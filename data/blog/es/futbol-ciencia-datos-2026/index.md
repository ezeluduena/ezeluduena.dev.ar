---
title: 'Ciencia de Datos Aplicada al Fútbol: mentoría de la DiploDatos 2026'
date: '2026-12-22'
description: 'Como proyecto de mentoría de la Diplomatura en Ciencia de Datos de FAMAF-UNC, junto a Farid Álvarez, Germán González y Marco Spalletti construimos un pipeline completo de analítica de fútbol sobre datos de Wyscout 2017/18: SPADL, xG, xT, VAEP, clustering de perfiles y un sistema de scouting. Cuento qué hicimos, qué encontramos y qué aprendimos.'
comment_section_title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
---

[/videos/futbol-ciencia-datos-2026.mp4](/videos/futbol-ciencia-datos-2026.mp4)

## El proyecto

Con Farid Álvarez, Germán González y Marco Spalletti hicimos la mentoría **Ciencia de Datos Aplicada al Fútbol**, con Guillermo Alonso como mentor. Fue la etapa final de la [Diplomatura en Ciencia de Datos, Aprendizaje Automático y sus Aplicaciones](https://diplodatos.famaf.unc.edu.ar/) (DiploDatos) de FAMAF-UNC, en 2026.

Nos propusimos tres objetivos:

1. Visualizar las dinámicas de juego.
2. Medir el impacto individual de las acciones de un partido.
3. Identificar perfiles y roles de juego entre los jugadores.

## El dataset

Usamos los datos abiertos de **Wyscout** (licencia CC BY 4.0) de la temporada 2017/18 de la Premier League, La Liga y la Serie A: **1.919.181 eventos** en **1.140 partidos**, con 60 equipos y más de 1.500 jugadores. Cada evento tiene coordenadas de inicio y fin, tipo y subtipo, jugador, equipo, minuto, período y etiquetas de resultado.

![Gráfico de barras con la cantidad de eventos por tipo: pases 984.696 (51,3 %), duelos 516.519 (26,9 %) y, muy por debajo, el resto.](event-types.webp)

*Los pases y los duelos suman más de tres cuartos de todos los eventos; los remates son apenas el 1,3 %.*

## Mirar el partido sin el ruido

Lo primero que permite la ciencia de datos es visualizar los partidos sin el ruido propio del juego, completos o faceta por faceta.

### Red de pases

Muestra cómo circula la pelota: cada nodo es un jugador, ubicado en su posición promedio, y cada línea representa la densidad de pases entre dos compañeros. Deja ver la disposición táctica, cuánto y cómo se asocia un equipo y qué tan adelantadas tiene sus líneas.

![Redes de pases del Real Madrid y del Barcelona en el partido que Barcelona ganó 3 a 0, una debajo de la otra.](pass-network.webp)

*Real Madrid (arriba) y Barcelona (abajo) en un mismo partido, con victoria 3 a 0 del Barcelona. El color más oscuro indica más pases realizados.*

### Mapas de calor

Muestran dónde ocurre un tipo de acción. En los pases de toda la temporada, el Barcelona tiene una distribución más uniforme y más volumen, algo esperable por su estilo de juego.

![Mapas de calor de los pases del Barcelona y del Real Madrid durante la temporada 2017/18.](pass-heatmaps.webp)

*Pases de la temporada: Barcelona (arriba) y Real Madrid (abajo). Cuanto más claro, más pases desde esa zona.*

Con las recuperaciones se puede analizar la presión. Los dos equipos recuperan una cantidad parecida de pelotas, pero el Barcelona presiona más alto, en campo rival, y el Madrid concentra, en comparación, más recuperaciones en campo propio, de carácter defensivo.

![Mapas de calor de las recuperaciones: Barcelona, 3.305 en total y 56 % en campo rival; Real Madrid, 3.359 y 52,8 %.](recoveries.webp)

*Recuperaciones: Barcelona (arriba) 56,0 % en campo rival; Real Madrid (abajo) 52,8 %. Ambos atacan hacia la derecha.*

### Mapa de tiros

Ubica cada remate en la cancha y marca si terminó en gol. El Barcelona remata menos, pero convierte una proporción mayor: más volumen de tiros no implica necesariamente más goles.

![Mapas de tiros: Barcelona, 502 tiros y 87 goles (17,3 %); Real Madrid, 631 tiros y 81 goles (12,8 %).](shot-map.webp)

*Barcelona (arriba) y Real Madrid (abajo). Las estrellas son goles. No incluye penales ni tiros libres.*

## ¿Cuánto vale una acción?

Visualizar permite descubrir patrones, pero queríamos ir más allá: cuantificar el valor de cada acción. Para eso usamos modelos de aprendizaje automático.

### xG: cuánto vale un remate

El **xG** (*Expected Goals*, goles esperados) le asigna a cada tiro un valor entre 0 y 1: su probabilidad de terminar en gol. Nuestro modelo es una regresión logística que no juzga el resultado ni la intención, solo la situación del remate: la distancia, el ángulo entre los postes, si es de cabeza o con el pie y si nace de un tiro libre.

![Cancha con tres remates y el cono que forma cada uno con los postes: 0,51 desde el centro del área, 0,15 desde un ángulo abierto y 0,04 desde media distancia.](xg-cones.webp)

*Cuanto más cerca y centrado el disparo, más ancho el cono y más alta la probabilidad de gol.*

**Cómo está implementado.** Calculamos la geometría de cada remate (la distancia al centro del arco y, con el teorema del coseno, el ángulo entre los postes) y entrenamos una regresión logística de scikit-learn:

```python
# distancias a cada poste (a, b) y ancho del arco (c), en metros
cos_angle = (a**2 + b**2 - c**2) / (2 * a * b)
df['angle_goal'] = np.degrees(np.arccos(cos_angle.clip(-1, 1)))

features = ['dist_goal', 'angle_goal', 'is_head', 'is_direct_fk']
X = StandardScaler().fit_transform(df[features])
model_xg = LogisticRegression(max_iter=1000, C=0.5)

# validación cruzada y ajuste final
auc = cross_val_score(model_xg, X, df['is_goal'], cv=5, scoring='roc_auc')
model_xg.fit(X, df['is_goal'])
df['xG'] = model_xg.predict_proba(X)[:, 1]
```

Sumado a lo largo de una temporada, el xG habla de la definición de un equipo. Barcelona y Real Madrid generaron ocasiones de valor parecido (77,7 y 80,4 goles esperados), pero el Barcelona convirtió **93 goles** y el Madrid **83**, sin contar penales. El Barcelona convirtió muchos más de los que el modelo estimaba.

![Evolución fecha a fecha del xG acumulado y de los goles de Barcelona y Real Madrid.](xg-cumulative.webp)

*La línea llena es el xG acumulado y la punteada, los goles (sin penales). En el Barcelona (arriba) la brecha crece; en el Madrid (abajo) las dos curvas terminan casi juntas.*

### xT: cuánto vale mover la pelota

El xG valora el remate, pero no la jugada que lo construyó. El **xT** (*Expected Threat*, amenaza esperada) divide la cancha en una grilla y le asigna a cada zona cuán peligroso es tener la pelota ahí. Un pase vale lo que sube esa amenaza: llevar la pelota al borde del área suma y tocar para atrás resta.

![Cancha dividida en una grilla de 16 por 12 zonas, con colores cada vez más intensos cerca del arco rival.](xt-grid.webp)

*Amenaza de cada zona, atacando hacia la derecha: el valor se concentra frente al arco.*

**Cómo está implementado.** Para cada zona se estima con qué frecuencia se remata, cuántos de esos remates son gol y a dónde va la pelota cuando no se remata. El valor se calcula iterando: una zona vale lo que se espera de rematar desde ahí más lo que valen las zonas a las que se puede mover la pelota.

```python
# transition[x, y, z, w]: probabilidad de mover la pelota de (x, y) a (z, w)
xT = np.zeros((16, 12))
for _ in range(10):
    move_value = np.einsum('xyzw,zw->xy', transition, xT)
    xT = pct_shoot * pct_goal + pct_move * move_value

# lo que aporta una acción
xT_added = xT[end_x, end_y] - xT[start_x, start_y]
```

Probamos una grilla de 16×12 y otra cuatro veces más fina:

| Grilla | Zonas | AUC | Brier |
| --- | ---: | ---: | ---: |
| 16×12 (elegida) | 192 | 0,686 | 0,0107 |
| 32×24 | 768 | 0,685 | 0,0108 |

*AUC mide cuánto distingue el modelo las acciones peligrosas (más alto es mejor) y Brier, el error de sus probabilidades (más bajo es mejor).*

Rindieron igual, así que nos quedamos con la más simple: cada zona tiene más datos y la estimación es más estable. También encontramos una limitación: **entre los 15 jugadores con más xT había 5 arqueros**, porque al salir jugando desde el área cualquier pase suma. El xT mira dónde está la pelota, pero no el contexto.

### VAEP: sumar el contexto

**VAEP** (*Valuing Actions by Estimating Probabilities*, valorar acciones estimando probabilidades) usa dos modelos de clasificación que, mirando cada acción y las tres anteriores, estiman la probabilidad de que el equipo haga un gol en las próximas 10 acciones y la de que lo reciba. El valor de una acción es cuánto sube la primera menos cuánto sube la segunda, así que una recuperación defensiva también vale.

**Cómo está implementado.** Con la librería [socceraction](https://github.com/ML-KULeuven/socceraction) armamos para cada acción un "estado de juego" con las acciones anteriores (tipo, resultado, parte del cuerpo, posición, movimiento y tiempo). Sobre esas variables entrenamos dos clasificadores, uno para marcar y otro para recibir, evaluados con predicciones sobre datos que el modelo no vio:

```python
gamestates = features.gamestates(actions, nb_prev_actions=3)
X = pd.concat([fn(gamestates) for fn in feat_fns], axis=1).fillna(0)

# uno para "marcar" y otro para "recibir"
model = lgb.LGBMClassifier(n_estimators=100, max_depth=3, num_leaves=8,
                           learning_rate=0.1, subsample=0.8, colsample_bytree=0.8)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
p = cross_val_predict(model, X, y, cv=cv, method='predict_proba')[:, 1]

# variación de ambas probabilidades en cada acción
values = vaep_formula.value(actions, p_score, p_concede)
```

Comparamos dos algoritmos, XGBoost y LightGBM:

| Métrica | XGBoost | LightGBM |
| --- | ---: | ---: |
| AUC, marcar | 0,774 | 0,776 |
| AUC, recibir | 0,743 | 0,741 |
| Brier, marcar | 0,0129 | 0,0129 |

*Validación cruzada de 5 particiones. Los dos modelos, además, coinciden en 9 de los 10 mejores jugadores.*

Dieron prácticamente igual y elegimos **LightGBM** porque es más rápido.

![Dispersión del valor ofensivo y defensivo por partido de cada jugador, con Messi muy a la derecha del resto.](vaep-offense-defense.webp)

*Cada punto es un jugador: hacia la derecha, más aporte ofensivo; hacia arriba, más aporte defensivo. Messi aparece muy a la derecha del resto.*

La correlación entre xT y VAEP por jugador es de apenas **0,41**: miden cosas distintas. Por eso usamos las dos en el sistema de scouting.

## Scouting: ¿quién podía reemplazar a Iniesta?

El problema: encontrar un reemplazante con el mismo estilo de juego cuando un jugador se va del club o lo pide un nuevo cuerpo técnico. Tradicionalmente, un ojeador veía algunos partidos de ciertos jugadores, tomaba notas y proponía nombres. Nosotros invertimos el orden: primero se define el estilo que se busca y después se rastrea en todos los partidos de todos los jugadores disponibles. Así pueden aparecer jugadores menos conocidos y con menor valor de mercado.

### Perfiles de juego

Usamos aprendizaje no supervisado. Cada jugador queda representado como un vector con la proporción de cada tipo de acción **SPADL** (*Soccer Player Action Description Language*, un formato estándar para describir acciones de fútbol): pases, tiros, regates, entradas, intercepciones y demás. A ese vector le sumamos sus métricas VAEP. Después estandarizamos todo y agrupamos a los jugadores con **K-Means**, eligiendo la cantidad de grupos con el método del codo, la inercia y el coeficiente de silhouette:

**Cómo está implementado.** Partimos de las acciones de cada jugador (con un mínimo de 100):

```python
# proporción de cada tipo de acción
counts = actions.groupby(['player_id', 'type_name']).size().unstack(fill_value=0)
counts = counts[counts.sum(axis=1) >= 100]
profile = counts.div(counts.sum(axis=1), axis=0)

# VAEP por partido, ofensivo y defensivo
profile = profile.join(vaep_by_player, how='inner').fillna(0)
X = StandardScaler().fit_transform(profile)
clusters = KMeans(n_clusters=4, n_init=20, random_state=42).fit_predict(X)
```

| Grupos | Inercia | Silhouette |
| ---: | ---: | ---: |
| 2 | 21.020 | 0,202 |
| 3 | 17.326 | 0,246 |
| **4** | **14.933** | **0,266** |
| 5 | 13.354 | 0,234 |
| 6 | 11.979 | 0,244 |
| 7 | 11.239 | 0,208 |

*Cuatro grupos dan el mayor silhouette, que mide qué tan bien separados quedan.*

Aparecen perfiles como arqueros, mediocampistas creativos, delanteros de área y defensores aguerridos. Para verlos usamos **UMAP**, una técnica que proyecta datos de muchas dimensiones en dos, tratando de que los parecidos queden cerca.

UMAP se usa solo para dibujar el mapa; los grupos ya vienen calculados por K-Means:

```python
embedding = umap.UMAP(n_neighbors=15, min_dist=0.1, metric='cosine',
                      random_state=42).fit_transform(X)
```

![Proyección UMAP de los jugadores en cuatro grupos de colores.](umap-clusters.webp)

*Cada punto es un jugador y la cercanía indica un estilo parecido.*

La similitud entre dos jugadores es la **similitud coseno** de sus vectores: si imaginamos a cada jugador como una flecha, cuanto menor es el ángulo entre dos flechas, más parecido juegan (1 es el máximo).

Para buscar reemplazantes usamos solo las proporciones de acciones, sin VAEP: así la similitud mide cómo juega, y el rendimiento se compara aparte.

```python
# estilo, sin métricas de valor
X_style = StandardScaler().fit_transform(profile[action_columns])
similarity = cosine_similarity(X_style[[iniesta]], X_style)[0]

# mismo puesto y al menos 10 partidos
candidates = scout.assign(similarity=similarity)
candidates = candidates[(candidates.position == 'MID') & (candidates.games >= 10)]
candidates.nlargest(5, 'similarity')
```

### El caso Iniesta

Al terminar la temporada 2017/18, Andrés Iniesta dejó el Barcelona y el club fichó a Philippe Coutinho y Arthur Melo. ¿Qué otras alternativas habría mostrado este método? Buscamos los jugadores más similares con al menos 10 partidos:

| Jugador (edad) | Partidos | Similitud | VAEP | xT |
| --- | ---: | ---: | ---: | ---: |
| **Iniesta (34)** | 30 | 1,00 | 0,227 | 0,519 |
| Kovačić (24) | 21 | 0,94 | 0,117 | 0,249 |
| Modrić (33) | 26 | 0,92 | 0,247 | 0,616 |
| Allan (28) | 38 | 0,92 | 0,233 | 0,258 |
| Ceballos (22) | 11 | 0,89 | 0,246 | 0,161 |

*VAEP y xT son promedios por partido; miden rendimiento y no intervienen en la similitud.*

![Radares que comparan a Iniesta con Kovačić y con Modrić.](radars.webp)

*Percentiles entre mediocampistas: en amarillo Iniesta y en celeste el jugador comparado. Kovačić es el más parecido por estilo y Modrić, el similar con más VAEP.*

![Barras de VAEP y xT por partido de Iniesta y sus cinco jugadores más similares.](similar-players.webp)

*Iniesta en amarillo frente a los cinco más similares; en verde, los que lo superan en esa métrica.*

**Kovačić** es el más parecido por estilo, pero rinde la mitad en VAEP. **Modrić, Allan y Ceballos** lo superan en VAEP, y Modrić también en xT, aunque tenía 33 años y, como Kovačić, pertenecía al Real Madrid. De ahí salen dos prospectos:

- **Allan** (Napoli): VAEP similar al de Iniesta, más acciones defensivas y remates y una cantidad de regates parecida, aunque menos xT.
- **Dani Ceballos**: mucho más joven, con VAEP y acciones ofensivas similares y gran proyección, aunque con una muestra más chica (11 partidos).

| Jugador | Referencia | Valor |
| --- | --- | ---: |
| Coutinho | fichaje, con variables | 160 M€ |
| Arthur | fichaje, con variables | 40 M€ |
| Ceballos | fichaje por el Real Madrid | 16,5 M€ |
| Allan | valor de mercado | 32 M€ |

*Coutinho y Arthur representaron 200 millones de euros; Ceballos y Allan sumaban 48,5 millones.*

## La conclusión

No podemos saber cómo habrían rendido Allan o Ceballos en el Barcelona. Sí que el análisis de grandes cantidades de datos es un muy buen complemento para el scouting: no necesariamente reemplaza al ojeador, pero le da información para afinar la puntería y no mirar solo a las estrellas.

## Links

**[Repositorio con notebooks, datos procesados y documentación](https://github.com/ggonzalez-exxo/futbol-ciencia-datos-2026)**

**[Presentación del sistema de scouting (PDF)](https://github.com/ggonzalez-exxo/futbol-ciencia-datos-2026/blob/main/notebooks/Presentacion%20P3_Sistema_Scouting.pdf)**

**[Diplomatura en Ciencia de Datos, Aprendizaje Automático y sus Aplicaciones](https://diplodatos.famaf.unc.edu.ar/)**
