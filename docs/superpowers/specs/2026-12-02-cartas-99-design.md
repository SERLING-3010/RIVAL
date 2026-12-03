# Cartas 99 (diseño)

Fecha: 02/12/2026. Estado: aprobado por el dueño («lo apruebo, pero con la media real del usuario»).

## Para qué

El dueño quiere una familia de cartas especiales que sea la cima de RIVAL. Cada carta hace referencia a uno de los mejores jugadores del mundo en su posición, sin mostrarlo nunca: en su lugar va una silueta que representa su apodo o su leyenda (una cabra, un alien, un androide…).

Cada carta se gana cumpliendo 10 objetivos parecidos, a escala de barrio, a los logros reales de ese jugador. Por ejemplo, ganar 3 ligas y 3 copas para la referencia de Cristiano Ronaldo.

## Lo que decidió el dueño

- **20 cartas, con 10 objetivos cada una.** Los objetivos se cumplen en cualquier orden.
- **La familia se abre con media 90.** El dueño pidió que fuera algo real y alcanzable dentro de la app.
  - La fórmula actual pone el techo práctico de un jugador muy bueno cerca de 90.
  - Con 99 literal, un arquero o un defensa no llegaría nunca: sin un gol por partido pierde hasta 4 puntos.
  - La carta muestra la **media real** del jugador, como las demás cartas (decisión del dueño al aprobar).
- **Los objetivos cuentan solo desde que el jugador llega a 90.** Los partidos anteriores no suman.
- **Cada carta es de su posición.**
  - Un arquero solo puede ganar las 3 de arquero, un defensa las 4 de defensa, un medio las 5 de medio y un delantero las 8 de delantero.
  - La posición sale del tipo de `attribute_rules.kind` (GK, DEF, MID, FWD), como el campo `positions` de las láminas de leyenda.
  - El jugador ve las 20 en la lista, con las de otras posiciones marcadas como no disponibles.
- **Sin animación.** Cada carta tiene diseño propio: textura, marco y silueta.
- **Hay que agregar datos nuevos: asistencias, atajadas y penales atajados.** El capitán los anota en la planilla de resultado y el equipo rival los confirma, igual que hoy con el tipo de gol. Valen para cualquier partido, con o sin árbitro.
- **Primero los diseños en el lienzo, después en la app.**
  - Los 20 se dibujan en el lienzo «RIVAL — propuesta de diseño» y el dueño los revisa ahí.
  - Una vez aprobados, se pasan a la app y el dueño los revisa en el iPhone con una pantalla de prueba.
  - En la app: un fondo con textura en la GPU como cuadro quieto, más la silueta como vector encima.

## Reglas que no cambian (de CLAUDE.md y de las familias anteriores)

- **Nunca aparecen nombres de jugadores reales,** ni números de camiseta, caras, escudos de clubes ni marcas. La carta se llama por su silueta: «La Cabra», «El Alien».
- **Las siluetas son originales.** Por ejemplo, la tortuga es una tortuga guerrera propia, no un personaje con marca registrada.
- **Nada se compra.** Las cartas se ganan solo con datos reales confirmados.
- **Todo total, racha o ventana exige rivales distintos,** como en las láminas de leyenda (`legend_counts`: al menos 3 rivales distintos).
- **Auditoría:** ganar una carta deja un evento con hash encadenado (`SPECIAL_CARD_AWARDED`), como las Prodigio.
- Máximo 150 líneas por archivo, cero `any` y capas separadas.

## Enfoques considerados

**Datos nuevos (quién los registra):**
- **A, elegido:** en la planilla de resultado, con confirmación del rival. Sirve para todos los partidos y es el mismo mecanismo de confianza que el tipo de gol.
- **B:** solo en el modo en vivo con árbitro. Es más confiable, pero los arqueros casi nunca avanzarían.

**Dibujo de las cartas:**
- **C, primero:** en el lienzo, para revisar el diseño antes de programarlo.
- **A, después:** fondo con textura en la GPU (quieto) más la silueta en vector.
- **B, descartado:** la silueta dentro del sombreador. Una cabra o una tortuga reconocibles salen toscas.

**Motor de objetivos:** se reutiliza el de las láminas de leyenda (`LegendRecord`, `LegendContext`, `count_where`, `streak_where`, `window_n`, `closed_window`) con tres campos nuevos en el registro. No se escribe un motor aparte.

## Las 20 cartas y sus objetivos

Cada línea es un objetivo. Todo cuenta desde que el jugador llegó a 90. «Final» es una final de copa. «Liga ganada» quiere decir que su equipo fue campeón de una liga que cerró mientras él jugaba en él.

### Arqueros

**El Gigante** (Courtois): un gigante de piedra con los brazos abiertos.
1. 150 atajadas
2. 20 partidos sin recibir gol
3. 5 seguidos sin recibir gol
4. 3 penales atajados
5. Una final ganada sin recibir gol
6. 1 liga ganada
7. 1 copa ganada
8. 10 atajadas en un partido ganado
9. Valoración de 8,5 o más en 10 partidos
10. 40 victorias

**El Pulpo** (Neuer): un pulpo que ataja con ocho brazos.
1. 200 atajadas
2. 25 partidos sin recibir gol
3. 3 ligas ganadas
4. 1 copa ganada
5. 2 asistencias
6. 8 seguidos sin perder
7. 5 penales atajados
8. Valoración de 9 o más en 5 partidos
9. 30 partidos sin perder (en total)
10. 60 partidos jugados

**El Ángel** (Casillas): un ángel con alas abiertas bajo el arco.
1. 3 penales atajados en finales o semifinales
2. 2 copas ganadas
3. 2 ligas ganadas
4. 30 partidos sin recibir gol
5. 6 seguidos sin recibir gol
6. 120 atajadas
7. Una final ganada atajando 8 o más
8. 50 victorias
9. Jugador del Mes 1 vez
10. 80 partidos jugados

### Defensas

**El Gladiador** (Sergio Ramos): un gladiador con casco y escudo.
1. 10 goles de cabeza
2. Gol en 2 finales
3. 4 copas ganadas
4. 3 ligas ganadas
5. 5 penales convertidos
6. 20 partidos sin recibir gol
7. Gol de cabeza en una final ganada
8. 15 goles
9. 50 victorias
10. Valoración de 8,5 o más en 15 partidos

**El Coloso** (Van Dijk): un coloso de pie, sereno, tapando el paso.
1. 25 partidos sin recibir gol
2. 20 seguidos sin perder
3. 1 liga ganada
4. 1 copa ganada
5. Valoración de 8,5 o más en 20 partidos
6. 8 goles de cabeza
7. 5 seguidos sin recibir gol
8. 40 victorias
9. 70 partidos jugados
10. 3 victorias contra el primero de la tabla

**El León** (Puyol): un león con melena al viento.
1. 30 partidos sin recibir gol
2. 3 ligas ganadas
3. 1 copa ganada
4. 5 goles de cabeza
5. 100 partidos jugados
6. 15 seguidos jugados con su equipo
7. Gol en una final
8. 60 victorias
9. Valoración de 8 o más en 25 partidos
10. Una final ganada sin recibir gol

**El Cañón** (Roberto Carlos): un cañón que dispara una pelota.
1. 8 goles de tiro libre
2. 15 asistencias
3. 3 ligas ganadas
4. 3 copas ganadas
5. 15 goles
6. Un gol de tiro libre en una final
7. 20 partidos sin recibir gol
8. 50 victorias
9. Gol y asistencia en el mismo partido 5 veces
10. 80 partidos jugados

### Medios

**El Ajedrecista** (Modrić): una mano que mueve una pieza de ajedrez.
1. 25 asistencias
2. 4 copas ganadas
3. 2 ligas ganadas
4. Jugador del Mes 2 veces
5. Valoración de 9 o más en 10 partidos
6. 15 goles
7. 100 partidos jugados
8. 60 victorias
9. Asistencia en 3 finales
10. 12 seguidos sin perder

**El Arquitecto** (Pirlo): un compás y un plano.
1. 6 goles de tiro libre
2. 30 asistencias
3. 3 ligas ganadas
4. 1 copa ganada
5. 5 penales convertidos
6. Valoración de 8,5 o más en 20 partidos
7. Asistencia en 5 seguidos
8. 50 victorias
9. Un gol olímpico o de tiro libre en una final
10. 80 partidos jugados

**El Colibrí** (Kanté): un colibrí, incansable.
1. 120 partidos jugados
2. 30 seguidos jugados con su equipo
3. 2 ligas ganadas
4. 1 copa ganada
5. 25 partidos sin recibir gol
6. 15 asistencias
7. Valoración de 8,5 o más en 25 partidos
8. 70 victorias
9. 15 seguidos sin perder
10. Jugador del Mes 1 vez

**El Francotirador** (De Bruyne): una mira telescópica.
1. 40 asistencias
2. 25 goles
3. 3 asistencias en un partido, 3 veces
4. 2 ligas ganadas
5. 1 copa ganada
6. 4 goles de tiro libre
7. Gol y asistencia en el mismo partido 10 veces
8. Jugador del Mes 2 veces
9. Valoración de 9 o más en 10 partidos
10. 60 victorias

**El Metrónomo** (Xavi): un metrónomo que marca el ritmo.
1. 35 asistencias
2. 4 ligas ganadas
3. 2 copas ganadas
4. 20 seguidos sin perder
5. 120 partidos jugados
6. Valoración de 8,5 o más en 30 partidos
7. Asistencia en 2 finales
8. 80 victorias
9. 25 partidos sin recibir gol
10. Jugador del Mes 2 veces

### Delanteros

**La Cabra** (Cristiano Ronaldo): una cabra de cuernos curvos en pose de festejo.
1. 3 ligas ganadas
2. 3 copas ganadas
3. 60 goles
4. 12 goles de cabeza
5. 6 goles de tiro libre
6. 12 penales convertidos
7. Gol en 3 finales
8. 6 hat-tricks
9. Gol en 10 seguidos
10. Jugador del Mes 3 veces

**El Alien** (Messi): un alien de cabeza grande y ojos almendrados.
1. 50 goles
2. 35 asistencias
3. Jugador del Mes 5 veces
4. 4 ligas ganadas
5. 2 copas ganadas
6. Gol y asistencia en el mismo partido 15 veces
7. 6 goles de tiro libre
8. 4 hat-tricks
9. Valoración de 9 o más en 15 partidos
10. Gol a 25 rivales distintos

**El Androide** (Haaland): un androide con visor.
1. 70 goles
2. 8 hat-tricks
3. 4 goles en un partido, 2 veces
4. 2 goles o más en 5 seguidos
5. Gol en 8 seguidos
6. 12 goles en 30 días
7. Goleador de una copa (el que más goles hizo en ella)
8. 1 liga ganada
9. 1 copa ganada
10. 15 goles de cabeza

**La Tortuga Guerrera** (Mbappé): una tortuga guerrera original, con antifaz y espadas, sin parecido a personajes con marca.
1. Hat-trick en una final
2. 50 goles
3. 2 ligas ganadas
4. 1 copa ganada
5. 15 asistencias
6. Gol en 6 seguidos
7. 15 goles de visitante
8. Jugador del Mes 2 veces
9. Gol a 20 rivales distintos
10. 4 hat-tricks

**El Mago** (Neymar): un mago con sombrero y varita.
1. 30 asistencias
2. 35 goles
3. 2 goles olímpicos o de chilena
4. 5 goles de tiro libre
5. Gol y asistencia en el mismo partido 12 veces
6. Valoración de 9 o más en 12 partidos
7. 2 ligas ganadas
8. 1 copa ganada
9. 8 penales convertidos
10. Jugador del Mes 2 veces

**El Faraón** (Salah): un faraón con su tocado.
1. 50 goles
2. Gol en 7 seguidos
3. 20 asistencias
4. 1 liga ganada
5. 1 copa ganada
6. Jugador del Mes 3 veces
7. 10 penales convertidos
8. Goleador de una copa
9. 15 goles de visitante
10. 60 victorias

**El Rinoceronte** (Ronaldo Nazário): un rinoceronte embistiendo.
1. 60 goles
2. 2 goles en una final ganada
3. 2 copas ganadas
4. 2 ligas ganadas
5. 5 hat-tricks
6. Gol en 8 seguidos
7. Goleador de una copa
8. 3 goles en un partido de copa
9. Jugador del Mes 3 veces
10. Gol a 25 rivales distintos

**El Lobo** (Lewandowski): un lobo aullando.
1. 5 goles en un partido
2. 80 goles
3. 4 ligas ganadas
4. 1 copa ganada
5. 12 penales convertidos
6. Gol en 10 seguidos
7. 10 hat-tricks
8. Goleador de una copa
9. 30 goles en 60 días
10. 10 goles de cabeza

## Lo que queda para quien lo construya

- **Datos nuevos.** Asistencia por gol (quién la dio), atajadas y penales atajados del arquero.
  - Columnas nuevas, migración, planilla en la app y confirmación del rival.
  - Pasan a `LegendRecord` como `assists`, `saves` y `penalties_saved`.
  - Mientras el rival no confirma, no cuentan.
- **Cuándo llegó a 90.** Se guarda la fecha la primera vez que la media calculada llega a 90 (`elite99_unlocked_at`) y no se recalcula hacia atrás. [Decisión del redactor]
  - Si después la media baja de 90, la familia sigue abierta y los objetivos siguen contando. El dueño lo aceptó («si baja, no pierde nada»).
  - Quien ya tenga 90 o más el día del lanzamiento toma como fecha de apertura el día en que se detecta, no una fecha reconstruida de su historial. [Decisión del redactor]
- **Atajadas y penales atajados.** En la planilla, cada equipo marca quién fue su arquero en ese partido; solo a ese jugador se le anotan. El rival confirma la planilla entera. [Decisión del redactor]
- **Ligas y copas ganadas.** Cuentan si se cerraron después de la apertura y el jugador jugó al menos un partido de esa competencia con ese equipo después de la apertura. [Decisión del redactor]
- **Contexto que falta para algunos objetivos** («ligas ganadas», «goleador de una copa», «victoria contra el primero de la tabla», «semifinal»).
  - Se calculan con lo que ya existe: `League.champion_team_id` y `closed_at`, las copas y `feat_competitions`.
  - Si alguno no se puede verificar, se cambia por otro parecido y se avisa al dueño.
- **Pantalla de la familia.** Lista de las 20 con su avance. Al tocar una, se ven los 10 objetivos. Las cartas que el jugador ganó se pueden elegir para mostrar en su ficha (`Showcase` con `kind: 'NINETY_NINE'` o similar).
- **Pruebas.** Cada objetivo con su prueba de dominio (alcanzado y no alcanzado), la regla de rivales distintos y el corte en la fecha de apertura.
