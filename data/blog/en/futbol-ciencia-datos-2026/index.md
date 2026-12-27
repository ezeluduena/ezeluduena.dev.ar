---
title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
date: '2026-12-22'
description: 'As the mentorship project of the Diploma in Data Science at FAMAF-UNC, together with Farid Álvarez, Germán González and Marco Spalletti we built a complete football analytics pipeline on Wyscout 2017/18 data: SPADL, xG, xT, VAEP, player clustering and a scouting system. This post covers what we did, what we found and what we learned.'
comment_section_title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
---

[/videos/futbol-ciencia-datos-2026.mp4](/videos/futbol-ciencia-datos-2026.mp4)

## The project

With Farid Álvarez, Germán González and Marco Spalletti, I took part in the **Applied Data Science in Football** mentorship, with Guillermo Alonso as mentor. It was the final stage of the [Diploma in Data Science, Machine Learning and Applications](https://diplodatos.famaf.unc.edu.ar/) (DiploDatos) at FAMAF, National University of Córdoba, in 2026.

We set three goals:

1. Visualize the dynamics of the game.
2. Measure the individual impact of the actions in a match.
3. Identify playing profiles and roles among players.

## The dataset

We used the open **Wyscout** data (CC BY 4.0 license) for the 2017/18 season of the Premier League, La Liga and Serie A: **1,919,181 events** in **1,140 matches**, with 60 teams and more than 1,500 players. Each event has start and end coordinates, type and subtype, player, team, minute, period and result tags.

![Bar chart of events by type: passes 984,696 (51.3%), duels 516,519 (26.9%) and everything else far behind.](event-types.webp)

*Passes and duels make up more than three quarters of all events; shots are only 1.3%.*

## Watching the match without the noise

The first thing data science offers is a way to see matches without the noise of the game itself, as a whole or one facet at a time.

### Passing network

It shows how the ball moves: each node is a player, placed at their average position, and each line represents the density of passes between two teammates. It reveals the tactical shape, how much and how a team links up, and how high its lines are.

![Passing networks of Real Madrid and Barcelona in the match Barcelona won 3-0, stacked.](pass-network.webp)

*Real Madrid (top) and Barcelona (bottom) in the same match, a 3-0 Barcelona win. A darker color means more passes made.*

### Heatmaps

They show where a type of action happens. Across the season's passes, Barcelona has a more even distribution and more volume, as expected from its style of play.

![Heatmaps of Barcelona's and Real Madrid's passes during the 2017/18 season.](pass-heatmaps.webp)

*Passes over the season: Barcelona (top) and Real Madrid (bottom). The lighter the area, the more passes from it.*

Ball recoveries let us analyze pressing. Both teams recover a similar number of balls, but Barcelona presses higher, in the opposition half, while Madrid, by comparison, concentrates more of its recoveries in its own half, in a defensive fashion.

![Recovery heatmaps: Barcelona, 3,305 in total and 56% in the opposition half; Real Madrid, 3,359 and 52.8%.](recoveries.webp)

*Recoveries: Barcelona (top) 56.0% in the opposition half; Real Madrid (bottom) 52.8%. Both attack to the right.*

### Shot map

It places every shot on the pitch and marks whether it went in. Barcelona shoots less but converts a larger share: more shots do not necessarily mean more goals.

![Shot maps: Barcelona, 502 shots and 87 goals (17.3%); Real Madrid, 631 shots and 81 goals (12.8%).](shot-map.webp)

*Barcelona (top) and Real Madrid (bottom). Stars are goals. Penalties and free kicks are not included.*

## What is an action worth?

Visualizing helps discover patterns, but we wanted to go further and quantify the value of each action. For that we used machine learning models.

### xG: what a shot is worth

**xG** (*Expected Goals*) gives each shot a value between 0 and 1: its probability of ending in a goal. Our model is a logistic regression that judges neither the outcome nor the intention, only the shooting situation: distance, angle between the posts, header or foot, and whether it comes from a free kick.

![Pitch with three shots and the cone each one forms with the posts: 0.51 from the center of the box, 0.15 from a wide angle and 0.04 from mid range.](xg-cones.webp)

*The closer and more central the shot, the wider the cone and the higher the chance of scoring.*

**How it's implemented.** We compute the geometry of each shot (the distance to the center of the goal and, with the law of cosines, the angle between the posts) and train a scikit-learn logistic regression:

```python
# distances to each post (a, b) and goal width (c), in meters
cos_angle = (a**2 + b**2 - c**2) / (2 * a * b)
df['angle_goal'] = np.degrees(np.arccos(cos_angle.clip(-1, 1)))

features = ['dist_goal', 'angle_goal', 'is_head', 'is_direct_fk']
X = StandardScaler().fit_transform(df[features])
model_xg = LogisticRegression(max_iter=1000, C=0.5)

# cross-validation and final fit
auc = cross_val_score(model_xg, X, df['is_goal'], cv=5, scoring='roc_auc')
model_xg.fit(X, df['is_goal'])
df['xG'] = model_xg.predict_proba(X)[:, 1]
```

Added up over a season, xG tells us about a team's finishing. Barcelona and Real Madrid created chances of similar value (77.7 and 80.4 expected goals), but Barcelona scored **93 goals** and Madrid **83**, excluding penalties. Barcelona scored many more than the model estimated.

![Matchday by matchday evolution of accumulated xG and goals for Barcelona and Real Madrid.](xg-cumulative.webp)

*The solid line is accumulated xG and the dashed one, goals (penalties excluded). For Barcelona (top) the gap grows; for Madrid (bottom) both curves end almost together.*

### xT: what moving the ball is worth

xG values the shot, but not the play that built it. **xT** (*Expected Threat*) divides the pitch into a grid and assigns each zone a value for how dangerous it is to have the ball there. A pass is worth the increase in threat: carrying the ball to the edge of the box adds value and playing it backwards subtracts.

![Pitch split into a 16 by 12 grid, with increasingly intense colors near the opposition goal.](xt-grid.webp)

*Threat of each zone, attacking to the right: value concentrates in front of goal.*

**How it's implemented.** For each zone we estimate how often players shoot, how many of those shots are goals and where the ball goes when they don't shoot. The value is computed iteratively: a zone is worth what you expect from shooting there plus what the zones you can move the ball to are worth.

```python
# transition[x, y, z, w]: probability of moving the ball from (x, y) to (z, w)
xT = np.zeros((16, 12))
for _ in range(10):
    move_value = np.einsum('xyzw,zw->xy', transition, xT)
    xT = pct_shoot * pct_goal + pct_move * move_value

# what an action adds
xT_added = xT[end_x, end_y] - xT[start_x, start_y]
```

We tried a 16×12 grid and another one four times finer:

| Grid | Zones | AUC | Brier |
| --- | ---: | ---: | ---: |
| 16×12 (chosen) | 192 | 0.686 | 0.0107 |
| 32×24 | 768 | 0.685 | 0.0108 |

*AUC measures how well the model tells dangerous actions apart (higher is better) and Brier, the error of its probabilities (lower is better).*

They performed the same, so we kept the simpler one: each zone has more data and the estimate is more stable. We also found a limitation: **there were 5 goalkeepers among the top 15 players by xT**, because when playing out from the box any pass adds value. xT looks at where the ball is, but not at the context.

### VAEP: adding context

**VAEP** (*Valuing Actions by Estimating Probabilities*) uses two classification models which, looking at each action and the three before it, estimate the probability that the team scores in the next 10 actions and the probability that it concedes. The value of an action is how much the first one rises minus how much the second one rises, so a defensive recovery counts too.

**How it's implemented.** With the [socceraction](https://github.com/ML-KULeuven/socceraction) library we build a "game state" for each action with the previous ones (type, result, body part, location, movement and time). On those features we train two classifiers, one for scoring and one for conceding, evaluated with predictions on data the model hasn't seen:

```python
gamestates = features.gamestates(actions, nb_prev_actions=3)
X = pd.concat([fn(gamestates) for fn in feat_fns], axis=1).fillna(0)

# one for "scoring" and one for "conceding"
model = lgb.LGBMClassifier(n_estimators=100, max_depth=3, num_leaves=8,
                           learning_rate=0.1, subsample=0.8, colsample_bytree=0.8)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
p = cross_val_predict(model, X, y, cv=cv, method='predict_proba')[:, 1]

# change in both probabilities for each action
values = vaep_formula.value(actions, p_score, p_concede)
```

We compared two algorithms, XGBoost and LightGBM:

| Metric | XGBoost | LightGBM |
| --- | ---: | ---: |
| AUC, scoring | 0.774 | 0.776 |
| AUC, conceding | 0.743 | 0.741 |
| Brier, scoring | 0.0129 | 0.0129 |

*5-fold cross-validation. Both models also agree on 9 of the top 10 players.*

The results were practically identical and we chose **LightGBM** because it is faster.

![Scatter plot of offensive and defensive value per match for each player, with Messi far to the right of the rest.](vaep-offense-defense.webp)

*Each dot is a player: further right means more offensive contribution; higher up, more defensive contribution. Messi sits far to the right of the rest.*

The correlation between xT and VAEP per player is only **0.41**: they measure different things. That is why we use both in the scouting system.

## Scouting: who could replace Iniesta?

The problem: finding a replacement with the same playing style when a player leaves the club or a new coaching staff asks for one. Traditionally, a scout watched a few matches of certain players, took notes and proposed names. We reversed the order: first define the style you want, then search every match of every available player. This can surface lesser-known players with a lower market value.

### Playing profiles

We used unsupervised learning. Each player is represented as a vector with the proportion of each **SPADL** action type (*Soccer Player Action Description Language*, a standard format to describe football actions): passes, shots, dribbles, tackles, interceptions and so on. To that vector we add their VAEP metrics. We then standardized everything and grouped players with **K-Means**, choosing the number of clusters with the elbow method, inertia and the silhouette coefficient:

**How it's implemented.** We start from each player's actions (with a minimum of 100):

```python
# share of each action type
counts = actions.groupby(['player_id', 'type_name']).size().unstack(fill_value=0)
counts = counts[counts.sum(axis=1) >= 100]
profile = counts.div(counts.sum(axis=1), axis=0)

# VAEP per match, offensive and defensive
profile = profile.join(vaep_by_player, how='inner').fillna(0)
X = StandardScaler().fit_transform(profile)
clusters = KMeans(n_clusters=4, n_init=20, random_state=42).fit_predict(X)
```

| Clusters | Inertia | Silhouette |
| ---: | ---: | ---: |
| 2 | 21,020 | 0.202 |
| 3 | 17,326 | 0.246 |
| **4** | **14,933** | **0.266** |
| 5 | 13,354 | 0.234 |
| 6 | 11,979 | 0.244 |
| 7 | 11,239 | 0.208 |

*Four clusters give the highest silhouette, which measures how well separated they are.*

Profiles such as goalkeepers, creative midfielders, box forwards and combative defenders emerge. To see them we used **UMAP**, a technique that projects high-dimensional data onto two dimensions while trying to keep similar points close.

UMAP is only used to draw the map; the groups already come from K-Means:

```python
embedding = umap.UMAP(n_neighbors=15, min_dist=0.1, metric='cosine',
                      random_state=42).fit_transform(X)
```

![UMAP projection of the players in four colored clusters.](umap-clusters.webp)

*Each dot is a player and closeness means a similar style.*

The similarity between two players is the **cosine similarity** of their vectors: picture each player as an arrow; the smaller the angle between two arrows, the more alike they play (1 is the maximum).

To look for replacements we use only the action proportions, without VAEP: that way similarity measures how a player plays, and performance is compared separately.

```python
# style, without value metrics
X_style = StandardScaler().fit_transform(profile[action_columns])
similarity = cosine_similarity(X_style[[iniesta]], X_style)[0]

# same position and at least 10 matches
candidates = scout.assign(similarity=similarity)
candidates = candidates[(candidates.position == 'MID') & (candidates.games >= 10)]
candidates.nlargest(5, 'similarity')
```

### The Iniesta case

At the end of the 2017/18 season Andrés Iniesta left Barcelona, and the club signed Philippe Coutinho and Arthur Melo. What other options would this method have shown? We looked for the most similar players with at least 10 matches:

| Player (age) | Matches | Similarity | VAEP | xT |
| --- | ---: | ---: | ---: | ---: |
| **Iniesta (34)** | 30 | 1.00 | 0.227 | 0.519 |
| Kovačić (24) | 21 | 0.94 | 0.117 | 0.249 |
| Modrić (33) | 26 | 0.92 | 0.247 | 0.616 |
| Allan (28) | 38 | 0.92 | 0.233 | 0.258 |
| Ceballos (22) | 11 | 0.89 | 0.246 | 0.161 |

*VAEP and xT are per-match averages; they measure performance and play no part in the similarity.*

![Radar charts comparing Iniesta with Kovačić and with Modrić.](radars.webp)

*Percentiles among midfielders: Iniesta in yellow and the compared player in light blue. Kovačić is the closest in style and Modrić the similar player with the highest VAEP.*

![Bars of VAEP and xT per match for Iniesta and his five most similar players.](similar-players.webp)

*Iniesta in yellow against the five most similar players; in green, those who beat him on that metric.*

**Kovačić** is the closest in style, but delivers half the VAEP. **Modrić, Allan and Ceballos** beat Iniesta on VAEP, and Modrić also on xT, although he was 33 and, like Kovačić, belonged to Real Madrid. Two prospects come out of this:

- **Allan** (Napoli): VAEP similar to Iniesta's, more defensive actions and shots and a similar number of dribbles, although lower xT.
- **Dani Ceballos**: much younger, with similar VAEP and attacking actions and great potential, although from a smaller sample (11 matches).

| Player | Reference | Value |
| --- | --- | ---: |
| Coutinho | transfer, with add-ons | €160M |
| Arthur | transfer, with add-ons | €40M |
| Ceballos | signing by Real Madrid | €16.5M |
| Allan | market value | €32M |

*Coutinho and Arthur represented €200 million; Ceballos and Allan added up to €48.5 million.*

## The conclusion

We cannot know how Allan or Ceballos would have performed at Barcelona. What we can say is that analyzing large amounts of data is a very good complement to scouting: it does not necessarily replace the scout, but gives them information to sharpen their aim and look beyond the stars.

## Links

**[Repository with notebooks, processed data and documentation](https://github.com/ggonzalez-exxo/futbol-ciencia-datos-2026)**

**[Scouting system presentation (PDF, in Spanish)](https://github.com/ggonzalez-exxo/futbol-ciencia-datos-2026/blob/main/notebooks/Presentacion%20P3_Sistema_Scouting.pdf)**

**[Diploma in Data Science, Machine Learning and Applications](https://diplodatos.famaf.unc.edu.ar/)**
