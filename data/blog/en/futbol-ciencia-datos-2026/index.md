---
title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
date: '2026-12-22'
description: 'As the mentorship project of the Diploma in Data Science at FaMAF-UNC, together with Farid Álvarez, Germán González and Marco Spalletti we built a complete football analytics pipeline on Wyscout 2017/18 data: SPADL, xG, xT, VAEP, player clustering and a scouting system. This post covers what we did, what we found and what we learned.'
comment_section_title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
---

## The mentorship

During 2026 I took the [Diploma in Data Science, Machine Learning and Applications](https://diplodatos.famaf.unc.edu.ar/) (DiploDatos) at the Faculty of Mathematics, Astronomy, Physics and Computing (FaMAF) of the National University of Córdoba. The last stage of the program is a **mentorship**: a real project, in a small group, with a mentor's guidance.

Our mentorship, **Applied Data Science in Football**, was led by Guillermo F. Alonso, and I worked on it with Farid Álvarez, Germán González and Marco Spalletti. The question that drove us was: **how can we measure player and team performance from event data, beyond goals and assists?**

The work lives in a [public repository](https://github.com/guillealonso/futbol-ciencia-datos-2026) with three notebooks, and we presented it at the 2026 Mentorship Days.

## The dataset

We used the open **Wyscout** dataset for the 2017/18 season (CC BY 4.0 license), covering three leagues: **Premier League, La Liga and Serie A**. In total:

- **1,919,181** match events.
- **1,140** matches.
- **1,582** players.

Each event includes type and subtype, player, team, minute, period, result tags and the start and end coordinates of the action. The events came as JSON and we converted them to Parquet for faster reads and lower memory use.

## SPADL and data curation

To compare actions across matches we needed a common representation. We used **SPADL** (Soccer Player Action Description Language), the standard proposed by Decroos et al. (2019), which translates each Wyscout event into an action with type, result, body part and coordinates.

Curation was a central part of the work and every decision was documented in the repository:

- Out of **1,919,181 events**, a single record with an invalid coordinate (`x = -1`) was removed; it was also an action with no tactical relevance.
- On the SPADL-converted actions, **86 duplicates** (0.006%) were detected and removed.
- The final dataset had **1,454,478 actions**.

### A silent bug worth finding

While reviewing the pipeline, we noticed that **90.27% of actions** had no destination coordinate (`end_x` / `end_y`): only 0.6% of passes and no duels or dribbles had an end point. In the raw Wyscout data, coverage was 100%.

The cause was not in the conversion logic but in a column name collision: the EDA had created `end_x` / `end_y` columns in the main dataframe, and when the converter tried to add its own, pandas renamed them with suffixes (`end_x_x`, `end_x_y`, …) without any warning. Fixing the collision recovered destination coordinates for passes, dribbles and duels.

### Positional bias

We also verified that the number of actions per match varies by position: forwards record noticeably fewer actions per 90 minutes (median 38.0) than midfielders (58.3) and defenders (59.5). That is why, in addition to normalizing by minutes played, we normalized metrics **by position** (z-score and percentile within each position) before comparing players.

## Visualizing the game

Before modeling, we used the data to look at matches without the noise of the game itself:

- **Passing networks:** who links up with whom and the average position of each player.
- **Heatmaps:** for example, Barcelona and Real Madrid recovered a similar number of balls, but Barcelona did it by pressing in the opposition half and Madrid more in its own.
- **Shot maps:** where each team shoots from and which shots end in goals.

## xG, xT and VAEP: what is an action worth?

### Expected Goals (xG)

We built a baseline xG model with logistic regression from shot geometry (distance, angle, body part, whether it comes from a set piece). Each shot gets a value between 0 and 1: its probability of ending in a goal.

Adding those values over a season says a lot about a team's finishing. For example, in La Liga 2017/18 Barcelona generated chances worth 77.7 expected goals and scored 87, while Real Madrid generated 80.4 and scored 81: similar chance volume, very different conversion efficiency.

### Expected Threat (xT)

xT values ball movement: it divides the pitch into a grid and assigns each zone a value for how dangerous it is to have the ball there. A pass is worth the increase in threat, and a backward pass can subtract.

We tried two grid resolutions, 16×12 and 32×24, and the finer one did not improve the metrics (AUC 0.6853 vs 0.6858 for 16×12): **we kept the simpler one**. We also found a clear limitation: among the top 15 players by xT there were **5 goalkeepers**, because when playing out from the box any pass increases threat. xT looks at where the ball is, but not at the context.

### VAEP

To add context we used **VAEP** (Valuing Actions by Estimating Probabilities), which trains two classifiers to estimate the probability that a team scores and the probability that it concedes in the next 10 actions, looking at the current action and the three previous ones. The value of an action is how much the first probability rises minus how much the second one rises.

We compared **XGBoost** and **LightGBM**:

Results for each one:

- **XGBoost:** 97.1 s, AUC 0.77441 (scoring) and 0.74297 (conceding), Brier 0.01290 and 0.00472.
- **LightGBM:** 54.6 s, AUC 0.77565 (scoring) and 0.74133 (conceding), Brier 0.01289 and 0.00475.

Predictive performance was practically the same, and the player ranking correlated 0.9849 (Spearman) between both models, so we chose **LightGBM** because it is 44% faster.

Moreover, the correlation between VAEP and xT per player was only **0.41**: they measure different things (VAEP includes defensive value, xT only values ball movement). That is why we use both metrics together in the scouting system.

## Player profiles and scouting

To group players by style we used **K-Means** on the proportions of each SPADL action type (standardized), choosing the number of clusters with the elbow method, inertia and silhouette coefficient. Four archetypes came out well separated, such as goalkeepers, creative midfielders, box forwards and combative defenders, and we visualized them in two dimensions with **UMAP**.

Comparing the 1,200 players with a known league, cluster composition was almost identical across the three leagues (for instance, the largest cluster groups 52.3% of players in England, 54.3% in Italy and 50.6% in Spain). In other words, **playing archetypes repeat across leagues**.

With that we built a **scouting system based on cosine similarity** between style vectors, considering only players with at least 10 matches and comparing within the same position. The case study was **Andrés Iniesta**'s replacement at Barcelona:

- The most similar player by style was **Mateo Kovačić** (0.94 similarity), but his VAEP per match was 0.117 against Iniesta's 0.227.
- Among similar players with better performance were **Luka Modrić** (0.92 similarity, VAEP 0.247), **Allan** (0.92, VAEP 0.233) and **Dani Ceballos** (0.89, VAEP 0.246, aged 22).
- For reference, Coutinho and Arthur cost Barcelona around €200 million; the two prospects we proposed, Allan and Ceballos, had a combined market value of €42.5 million. Modrić remained a benchmark: he was 33 and played for Real Madrid.

We cannot know what would have happened if Barcelona had signed any of them. The system's contribution is different: **complementing the scout's work** with evidence on style and performance, instead of looking only at stars.

## My part in the project

In the final video I presented the introduction, the dataset, the visualizations and xG. In the repository I contributed to:

- The analysis and visualization exercises of Practical 1: side-by-side shot maps and accumulated xG versus actual goals.
- The curation and conclusions of Practical 2, including fixes to the SPADL conversion pipeline and the analysis of action type distribution.
- The cross-league comparison of player profiles in Practical 3.

We worked with branches and pull requests on GitHub, one notebook per practical, and the README and FAQ as living documentation of the project.

## What I took away

- **Silent bugs are the most expensive ones.** The duplicated column issue did not break anything: it just left missing data that could have gone unnoticed. Checking coverage of key columns became part of the checklist.
- **Metrics are not interchangeable.** xG, xT and VAEP answer different questions, and using them together gives a richer picture than any one alone.
- **Football context matters.** Understanding why a goalkeeper showed up in the xT top list or why forwards have fewer actions per match was as important as the model.
- **Documenting decisions is part of the work.** The curation report and FAQ forced us to justify every decision and make it easier for someone else to reproduce the analysis.

## Links

**[Repository with notebooks, processed data and documentation](https://github.com/guillealonso/futbol-ciencia-datos-2026)**

**[Final mentorship presentation video](https://drive.google.com/file/d/1OmD3yhpV34kkVz9Opc_E4hw3d2ZkuoAZ/view?usp=sharing)**

<https://drive.google.com/file/d/1OmD3yhpV34kkVz9Opc_E4hw3d2ZkuoAZ/view>

**[Scouting system presentation (PDF)](https://github.com/guillealonso/futbol-ciencia-datos-2026/blob/main/notebooks/Presentacion%20P3_Sistema_Scouting.pdf)**

**[Diploma in Data Science, Machine Learning and Applications](https://diplodatos.famaf.unc.edu.ar/)**
