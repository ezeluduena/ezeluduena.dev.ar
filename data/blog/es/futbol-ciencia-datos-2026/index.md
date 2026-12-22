---
title: 'Ciencia de Datos Aplicada al Fútbol: mentoría de la DiploDatos 2026'
date: '2026-12-22'
description: 'Como proyecto de mentoría de la Diplomatura en Ciencia de Datos de FaMAF-UNC, junto a Farid Álvarez, Germán González y Marco Spalletti construimos un pipeline completo de analítica de fútbol sobre datos de Wyscout 2017/18: SPADL, xG, xT, VAEP, clustering de perfiles y un sistema de scouting. Cuento qué hicimos, qué encontramos y qué aprendimos.'
comment_section_title: 'Applied Data Science in Football: a DiploDatos 2026 mentorship project'
---

## La mentoría

Durante 2026 cursé la [Diplomatura en Ciencia de Datos, Aprendizaje Automático y sus Aplicaciones](https://diplodatos.famaf.unc.edu.ar/) (DiploDatos) de la Facultad de Matemática, Astronomía, Física y Computación (FaMAF) de la UNC. La última etapa de la diplomatura es una **mentoría**: un proyecto real, en grupo reducido, con acompañamiento de un mentor o mentora.

Nuestra mentoría, **Ciencia de Datos Aplicada al Fútbol**, estuvo a cargo de Guillermo F. Alonso, y la hice junto a Farid Álvarez, Germán González y Marco Spalletti. La pregunta que nos guió fue: **¿cómo medir el rendimiento de jugadores y equipos con datos de eventos, más allá de goles y asistencias?**

El trabajo quedó en un [repositorio público](https://github.com/guillealonso/futbol-ciencia-datos-2026) con tres notebooks y lo presentamos en las Jornadas de Mentorías de la cohorte 2026.

## El dataset

Usamos los datos abiertos de **Wyscout** de la temporada 2017/18 (licencia CC BY 4.0), que cubren tres ligas: **Premier League, La Liga y Serie A**. En total:

- **1.919.181 eventos** de juego.
- **1.140 partidos**.
- **1.582 jugadores**.

Cada evento incluye tipo y subtipo, jugador, equipo, minuto, período, etiquetas de resultado y coordenadas de inicio y fin de la acción. Los eventos venían en JSON y los convertimos a Parquet para trabajar con lecturas más rápidas y menor uso de memoria.

## SPADL y curación de datos

Para poder comparar acciones de distintos partidos necesitábamos una representación común. Usamos **SPADL** (Soccer Player Action Description Language), el estándar propuesto por Decroos et al. (2019), que traduce cada evento de Wyscout a una acción con tipo, resultado, parte del cuerpo y coordenadas.

La curación fue una parte central del trabajo y quedó documentada decisión por decisión en el repositorio:

- De **1.919.181 eventos** se eliminó un único registro con una coordenada inválida (`x = -1`), que además era una acción sin relevancia táctica.
- Sobre las acciones convertidas a SPADL se detectaron y eliminaron **86 duplicados** (0,006%).
- El dataset final quedó en **1.454.478 acciones**.

### Un bug silencioso que valió la pena encontrar

En una revisión del pipeline detectamos que el **90,27% de las acciones** se estaba quedando sin coordenada de destino (`end_x` / `end_y`): apenas el 0,6% de los pases y ningún duelo o regate tenían punto final. En los datos crudos de Wyscout la cobertura era del 100%.

La causa no estaba en la lógica de conversión sino en una colisión de nombres: el EDA había creado columnas `end_x` / `end_y` en el dataframe general, y cuando el conversor intentó agregar las suyas, pandas las renombró con sufijos (`end_x_x`, `end_x_y`, …) sin emitir ningún warning. Al corregir la colisión de nombres se recuperaron las coordenadas de destino de pases, regates y duelos.

### Sesgo posicional

También verificamos que la cantidad de acciones por partido varía según la posición: los delanteros registran bastantes menos acciones por 90 minutos (mediana 38,0) que mediocampistas (58,3) y defensores (59,5). Por eso, además de normalizar por minutos jugados, normalizamos las métricas **por posición** (z-score y percentil dentro del puesto) antes de comparar jugadores.

## Visualizar el juego

Antes de modelar, usamos los datos para mirar los partidos sin el ruido propio del juego:

- **Redes de pases:** quién se asocia con quién y en qué posición promedio juega cada uno.
- **Mapas de calor:** por ejemplo, Barcelona y Real Madrid recuperaban una cantidad similar de pelotas, pero el Barcelona lo hacía con presión en campo rival y el Madrid más en campo propio.
- **Mapas de tiros:** desde dónde remata cada equipo y cuáles terminan en gol.

## xG, xT y VAEP: ¿cuánto vale una acción?

### Expected Goals (xG)

Construimos un modelo base de xG con regresión logística a partir de la geometría del remate (distancia, ángulo, parte del cuerpo, si nace de pelota parada). Cada tiro recibe un valor entre 0 y 1: su probabilidad de terminar en gol.

Sumar esos valores a lo largo de la temporada dice bastante sobre la definición de un equipo. Por ejemplo, en La Liga 2017/18 el Barcelona generó oportunidades por 77,7 goles esperados y convirtió 87, mientras que el Real Madrid generó 80,4 y convirtió 81: volumen de ocasiones parecido, eficacia de conversión muy distinta.

### Expected Threat (xT)

xT valora el movimiento del balón: divide la cancha en una grilla y le asigna a cada zona un valor según cuán peligroso es tener la pelota ahí. Un pase vale lo que sube la amenaza, y un pase hacia atrás puede restar.

Probamos dos resoluciones de grilla, 16×12 y 32×24, y la más fina no mejoró las métricas (AUC 0,6853 contra 0,6858 de la de 16×12): **nos quedamos con la más simple**. También encontramos una limitación clara: entre los 15 jugadores con más xT aparecían **5 arqueros**, porque al salir jugando desde el área cualquier pase aumenta la amenaza. xT mira dónde está la pelota, pero no el contexto.

### VAEP

Para incorporar contexto usamos **VAEP** (Valuing Actions by Estimating Probabilities), que entrena dos clasificadores para estimar la probabilidad de que un equipo anote y la de que reciba un gol en las próximas 10 acciones, mirando la acción actual y las tres anteriores. El valor de una acción es cuánto sube la primera probabilidad menos cuánto sube la segunda.

Comparamos **XGBoost** y **LightGBM**:

Los resultados de cada uno:

- **XGBoost:** 97,1 s, AUC 0,77441 (anotar) y 0,74297 (recibir), Brier 0,01290 y 0,00472.
- **LightGBM:** 54,6 s, AUC 0,77565 (anotar) y 0,74133 (recibir), Brier 0,01289 y 0,00475.

El rendimiento predictivo fue prácticamente el mismo y el ranking de jugadores correlacionó 0,9849 (Spearman) entre ambos modelos, así que elegimos **LightGBM** porque es un 44% más rápido.

Además, la correlación entre VAEP y xT por jugador fue de apenas **0,41**: miden cosas distintas (VAEP incluye valor defensivo, xT solo valora el movimiento del balón). Por eso usamos las dos métricas juntas en el sistema de scouting.

## Perfiles de juego y scouting

Para agrupar jugadores por estilo usamos **K-Means** sobre las proporciones de cada tipo de acción de SPADL (estandarizadas), eligiendo el número de clusters con el método del codo, la inercia y el coeficiente de silhouette. Quedaron bien separados cuatro arquetipos, como arqueros, mediocampistas creativos, delanteros de área y defensores aguerridos, y los visualizamos en dos dimensiones con **UMAP**.

Comparando los 1.200 jugadores con liga conocida, la composición de clusters resultó casi idéntica en las tres ligas (por ejemplo, el cluster más grande agrupa al 52,3% de los jugadores en Inglaterra, 54,3% en Italia y 50,6% en España). Es decir, los **arquetipos de juego se repiten entre ligas**.

Con eso armamos un sistema de **scouting por similitud coseno** entre vectores de estilo, considerando solo jugadores con al menos 10 partidos y comparando dentro de la misma posición. El caso de estudio fue el reemplazo de **Andrés Iniesta** en el Barcelona:

- El jugador más parecido por estilo fue **Mateo Kovačić** (similitud 0,94), pero su VAEP por partido era 0,117 contra 0,227 de Iniesta.
- Entre los similares con mejor rendimiento aparecieron **Luka Modrić** (0,92 de similitud, VAEP 0,247), **Allan** (0,92, VAEP 0,233) y **Dani Ceballos** (0,89, VAEP 0,246, con 22 años).
- Como referencia, Coutinho y Arthur le costaron al Barcelona unos 200 millones de euros; los dos prospectos que propusimos, Allan y Ceballos, sumaban un valor de mercado de 42,5 millones. Modrić quedaba como referencia: tenía 33 años y jugaba en el Real Madrid.

No podemos saber qué habría pasado si el Barcelona hubiera fichado a alguno de ellos. El aporte del sistema es otro: **complementar el trabajo del ojeador** con evidencia sobre estilo y rendimiento, y no mirar solo las estrellas.

## Mi parte en el proyecto

En el video final presenté la introducción, el dataset, las visualizaciones y el xG. En el repositorio participé de:

- Los ejercicios de análisis y visualización del Práctico 1: shot maps comparados y evolución del xG acumulado frente a los goles reales.
- La curación y las conclusiones del Práctico 2, incluyendo correcciones al pipeline de conversión SPADL y el análisis de la distribución de tipos de acción.
- El análisis comparativo de perfiles de jugadores entre ligas del Práctico 3.

Trabajamos con ramas y pull requests en GitHub, notebooks separados por práctico y el README y la FAQ como documentación viva del proyecto.

## Lo que me llevé

- **Los bugs silenciosos son los más caros.** El problema de las columnas duplicadas no rompía nada: solo dejaba datos faltantes que podrían haber pasado desapercibidos. Revisar cobertura de columnas clave se volvió parte del checklist.
- **Las métricas no son intercambiables.** xG, xT y VAEP responden preguntas distintas y usarlas juntas da una lectura más rica que cualquiera por separado.
- **El contexto futbolístico importa.** Entender por qué un arquero aparecía en el top de xT o por qué los delanteros tienen menos acciones por partido fue tan importante como el modelo.
- **Documentar decisiones es parte del trabajo.** El reporte de curación y la FAQ nos obligaron a justificar cada decisión y facilitan que otra persona reproduzca el análisis.

## Links

**[Repositorio con notebooks, datos procesados y documentación](https://github.com/guillealonso/futbol-ciencia-datos-2026)**

**[Video de presentación final de la mentoría](https://drive.google.com/file/d/1OmD3yhpV34kkVz9Opc_E4hw3d2ZkuoAZ/view?usp=sharing)**

<https://drive.google.com/file/d/1OmD3yhpV34kkVz9Opc_E4hw3d2ZkuoAZ/view>

**[Presentación del sistema de scouting (PDF)](https://github.com/guillealonso/futbol-ciencia-datos-2026/blob/main/notebooks/Presentacion%20P3_Sistema_Scouting.pdf)**

**[Diplomatura en Ciencia de Datos, Aprendizaje Automático y sus Aplicaciones](https://diplodatos.famaf.unc.edu.ar/)**
