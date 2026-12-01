# Láminas especiales: 8 niveles con 10 objetivos (diseño, Sprints 42–43)

Fecha: 30/11/2026. Estado: por aprobar por el dueño. Diseño visual aprobado en el lienzo (página «Modo manager»: En Llamas, Bajo Cero, Tormenta Eléctrica, Titán, Huracán, Veneno, Fantasma y Eclipse).

## Para qué

Darle a los mejores jugadores metas largas y muy difíciles, cada una con su carta animada. Los objetivos hacen guiños al fútbol real sin usar nombres, caras ni marcas.

## Lo que decidió el dueño

- **Cuáles:** las 8 láminas, con los nombres, las animaciones y los 10 objetivos que están en el lienzo.
- **Cómo se ganan:** con los **10 objetivos** cumplidos.
- **Dificultad:** los objetivos tienen que ser difíciles.
- **Animación:** con «tecnología de vanguardia».

## Decisiones de Claude [DECISIÓN], para revisar

1. **Familia aparte, «Láminas de leyenda».** No reemplazan la escala de gemas, que va por media. Se ganan una vez y quedan para siempre.
   - El jugador puede elegirlas como la carta que muestra (vitrina, `showcase`, como ya pasa con las especiales y las de evento).
   - No suben atributos: para eso están las hazañas.
   - Suman al valor de mercado igual que una especial (+40 monedas virtuales cada una).
2. **Requisitos:**
   - **Media:** 85 o más **en el momento de completar el décimo objetivo**. Después ya no se pierde.
   - **Titán:** además, la posición de la carta tiene que ser ARQ o DEF.
3. **Qué partidos cuentan:** solo los partidos con resultado **confirmado** y en los que el jugador está en la planilla de su equipo, como en las hazañas. Para los objetivos de equipo (Huracán, Eclipse, Titán) el jugador también tiene que haber estado en la planilla.
4. **Objetivos «en vivo»** (minuto del gol, marcador al entretiempo, orden de los goles):
   - Cuentan solo en partidos con registro en vivo terminado cuyo marcador en vivo coincide con el resultado confirmado. Si no coincide, ese partido no cuenta para nada «en vivo», y así no se pueden inventar.
   - El goleador sale del gol en vivo con jugador asignado. Los goles «sin asignar» cuentan para el equipo, no para el jugador.
5. **Nivel de los equipos en cada partido** (Matagigantes, Escalada, «el equipo de mayor nivel de tu ciudad»):
   - Hoy ese nivel solo queda en la auditoría. Se agrega la tabla `match_rating` (contrato, nivel de cada equipo antes y después). Se llena al confirmar cada resultado (`settlement_service`).
   - Solo cuenta desde que exista la tabla: los partidos anteriores no tienen ese dato.
6. **«Rivales distintos»:** las rachas siguen la regla de las hazañas, con al menos 3 rivales distintos en la racha.
7. **Al ganarla:** se guarda como `SpecialCard` con código `LEYENDA_<NOMBRE>`. Se revisa en `card_awards.after_result`, como las demás cartas, y llega el aviso push «carta nueva».
8. **Animación:** se dibuja con Skia `RuntimeEffect` (sombreadores de GPU) y Reanimated, que ya vienen en Expo 58 (Skia 2.14, Reanimated 4.7). Cada lámina tiene su sombreador:
   - **fuego:** llama con ruido que sube;
   - **hielo:** escarcha que crece y temblor al final;
   - **rayo:** descargas con temblor;
   - **piedra:** grietas con luz;
   - **remolino:** espiral que gira;
   - **ácido:** líquido con ondas y gotas;
   - **niebla:** desvanecido con estela;
   - **eclipse:** disco que tapa una corona de luz.

   Con «reducir movimiento» activado, la carta queda quieta en su mejor cuadro. El texto lleva contorno oscuro para leerse sobre cualquier fondo.

## Datos por partido (registro de lámina)

Se arma desde `feat_history`, ampliando el `MatchRecord` de las hazañas.

- **Partido:** fecha, equipo, rival, lado (local o visitante) y barrio del rival.
- **Resultado:** goles del jugador, goles a favor y en contra, W/D/L y valoración de compañeros.
- **Goles con tipo:** los confirmados.
- **Copa:** si es de copa, la ronda, si es la final y si la ganó.
- **Cómo jugó:** como miembro, refuerzo o préstamo.
- **Niveles:** el de los dos equipos antes del partido y el del propio después.
- **Línea de tiempo en vivo**, si vale (punto 4): cada gol con equipo, goleador, periodo, minuto y descuento, más el marcador al descanso.

Con esos datos se calcula cada objetivo como avance (`Progress`: actual / meta / logrado). Las funciones de rachas, ventanas y totales de `feat_rules` ya existen.

## Objetivos (los 80 del lienzo, medibles)

«Gol ganador» es el gol que pone a tu equipo arriba sin que el rival vuelva a empatar. «Rompe empate» es el gol que lleva el marcador de empate a ventaja. Ambos se calculan con la línea de tiempo en vivo. «30 días» y «60 días» son ventanas móviles por fecha.

**En Llamas:**
1. Gol en 8 partidos seguidos, contra 4 rivales distintos o más.
2. 3 goles en 10 minutos o menos (en vivo).
3. 3 hat-tricks en 30 días.
4. 5 goles en un partido.
5. 25 goles en 30 días.
6. Gol antes del minuto 2 (en vivo).
7. Goles confirmados de cabeza, penal, tiro libre y chilena.
8. 10 victorias seguidas.
9. Valoración media de 8,5 o más en 10 partidos seguidos.
10. Carta de evento «Jugador del Mes» en dos meses seguidos.

**Bajo Cero:**
1. Gol ganador en el descuento del segundo tiempo, 3 veces (en vivo).
2. Victoria después de perder por 3, con gol tuyo (en vivo).
3. 5 penales confirmados en victorias por un gol.
4. Un gol olímpico confirmado.
5. Gol en los últimos 5 minutos del tiempo reglamentario o en el descuento, en 10 partidos (en vivo).
6. Gol en una final de copa ganada.
7. 5 victorias con gol tuyo contra equipos con 200 o más puntos de nivel por encima.
8. 5 victorias que iban perdiendo al descanso (en vivo).
9. 15 partidos seguidos sin perder.
10. 2 chilenas confirmadas.

**Tormenta Eléctrica:**
1. 2 goles tuyos con 3 minutos o menos de diferencia (en vivo).
2. Gol antes del minuto 10 en 5 partidos (en vivo).
3. Gol en el primer minuto del segundo tiempo (en vivo).
4. 3 goles tuyos antes del minuto 15 (en vivo).
5. 2 partidos seguidos con gol tuyo antes del minuto 5 (en vivo).
6. 15 goles en 10 partidos seguidos.
7. Gol en 6 partidos seguidos.
8. Gol en los dos tiempos, en 5 partidos (en vivo).
9. Gol antes del minuto 3 en una final de copa ganada (en vivo).
10. 30 goles en 60 días.

**Titán** (solo ARQ o DEF):
1. 10 partidos sin recibir gol.
2. 5 seguidos sin recibir gol.
3. 5 victorias 1-0.
4. Copa ganada recibiendo 2 goles o menos en todo el torneo.
5. 20 seguidos sin perder.
6. Una ventana de 30 días con 6 partidos o más y ninguno con más de un gol recibido.
7. 5 victorias por un gol sin recibir en el segundo tiempo (en vivo).
8. Final de copa ganada sin recibir gol.
9. 50 partidos.
10. Valoración de 8 o más en 10 seguidos.

**Huracán:**
1. Victoria por 6 o más de diferencia.
2. Tu equipo mete 3 goles en 5 minutos o menos (en vivo).
3. 10 seguidos con tu equipo marcando 3 o más.
4. Final de copa ganada por 3 o más.
5. Partido con 2 goles tuyos o más y 5 o más de tu equipo.
6. 50 goles de tu equipo en 30 días.
7. Tu equipo marca en los dos tiempos en 10 partidos (en vivo).
8. Victorias contra 8 rivales distintos en 30 días.
9. Tu equipo sube 300 puntos de nivel desde tu primer partido con nivel registrado.
10. 5 goleadores distintos de tu equipo en un partido, tú entre ellos (en vivo; con goles asignados).

**Veneno:**
1. 10 goles que rompen un empate (en vivo).
2. Tu gol en 5 victorias 1-0.
3. Gol ganador en una ronda de eliminación de copa (en vivo; sin línea de tiempo vale si el partido terminó 1-0 con tu gol).
4. Gol ganador en los últimos 10 minutos, 5 veces (en vivo).
5. Gol del empate cuando tu equipo perdía, 5 veces (en vivo).
6. 15 goles en victorias por un gol.
7. Gol del empate y gol ganador tuyos en el mismo partido (en vivo).
8. Gol en 3 partidos de copa seguidos.
9. 3 victorias empatadas al descanso con tu gol en el segundo tiempo (en vivo).
10. Máximo goleador de tu equipo en una ventana de 30 días, con 5 o más.

**Fantasma:**
1. Gol en tu primer partido después de 30 días o más sin jugar.
2. 5 goles de cabeza confirmados.
3. Gol de cabeza en el descuento: un gol en vivo con tipo cabeza que el rival confirmó en la planilla.
4. Gol como refuerzo o préstamo con 3 equipos distintos.
5. Gol contra equipos de 4 barrios distintos.
6. Gol en 3 finales de copa.
7. 15 partidos seguidos de tu equipo jugados, sin faltar a ninguno.
8. Gol con 2 equipos distintos en el mismo mes.
9. 5 victorias en que tu equipo no marcó en el primer tiempo y tú sí en el segundo (en vivo).
10. Gol contra 10 rivales distintos.

**Eclipse:**
1. 10 victorias de visitante.
2. Victoria de visitante contra el equipo de mayor nivel de tu ciudad en ese momento.
3. 5 victorias seguidas de visitante (cuentan solo los partidos de visitante).
4. Final de copa ganada como visitante.
5. Victoria de visitante por 4 o más.
6. Victoria de visitante perdiendo al descanso (en vivo).
7. Gol en 10 partidos de visitante.
8. 12 de visitante seguidos sin perder.
9. Victorias de visitante contra 8 rivales distintos.
10. Hat-trick de visitante.

## Lo que no se hace

- No hay láminas de equipo ni del DT: estas son del jugador.
- No se recalcula el nivel histórico de partidos viejos (punto 5).
- No se compran ni se intercambian.

## Partes

- **Sprint 42 (backend):** tabla `match_rating`, registro de lámina con línea de tiempo en vivo, las 8 definiciones con sus 80 objetivos y pruebas, avance por jugador (`GET /api/v1/users/{id}/leyendas`) y entrega automática.
- **Sprint 43 (app):** los 8 sombreadores Skia, la carta animada (frente, reverso y vitrina), la pantalla de avance con los 10 objetivos de cada lámina, y pruebas.
