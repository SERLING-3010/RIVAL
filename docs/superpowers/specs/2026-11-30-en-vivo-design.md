# Partido en vivo con planillero (diseño, Sprint 39)

Fecha: 30/11/2026. Estado: por aprobar por el dueño.

## Para qué

Los partidos casi nunca empiezan ni terminan a la hora pactada. Hoy RIVAL solo sabe la hora del contrato, y el marcador y los goles se llenan de memoria después del partido.

El dueño quiere un modo **En vivo** en la pantalla del partido para:
- marcar el inicio y el final reales;
- llevar un cronómetro;
- anotar los goles en el momento.

Al terminar, la app sabe cuánto duró cada tiempo. La planilla y el marcador ya no dependen de la memoria de nadie.

## Lo que decidió el dueño

> **Cambio del 30/11/2026 (después de ver el lienzo):** hay **un solo planillero por partido, de cualquiera de los dos equipos**: el DT o capitán que inicie primero, o el árbitro si hay uno. **El planillero anota los goles de los dos equipos y puede anular cualquiera.** Al final, cada equipo confirma el resultado. Esto reemplaza «cada equipo anota los suyos» y la espera de 15 minutos del visitante. [DECISIÓN] Si el teléfono del planillero falla, puede seguir el otro staff del día de su mismo equipo.

- **Ubicación:** un botón **«En vivo»** arriba a la derecha de la pantalla del partido.
- **Control: un solo planillero** (opción 1).
  - Si el partido tiene árbitro asignado, el planillero es el árbitro.
  - Si no, es el DT o el capitán del equipo local, es decir, el staff del día (`matchday_staff`).
  - El rol se llama **«Planillero»**.
- **Goles:** cada equipo anota los suyos y el rival los ve llegar en vivo.
- **Cierre:** al terminar, el marcador en vivo queda como propuesta en el reporte de los dos equipos, y cada uno lo confirma con un toque. Se mantiene la regla actual: **el resultado vale cuando ambos coinciden**.
- **Modos del cronómetro:**
  - Tiempos de **45** o **25** minutos.
  - **Libre:** «Iniciar» y «Terminar partido». La app calcula cuánto duró cada tiempo.
- **Implementación: A.**
  - El estado vive en el servidor.
  - Las pantallas abiertas lo consultan cada pocos segundos, igual que el chat del partido (`useMatchChat`).
  - El cronómetro corre en cada teléfono a partir de las horas guardadas en el servidor.

## Enfoques considerados

- **A. Servidor con sondeo (elegido).** Reutiliza el mecanismo del chat. Los goles se ven con un atraso de 3 a 5 segundos, que basta para un partido de barrio.
- **B. Websockets.** Se ven al instante, pero exigen infraestructura que aún no está desplegada. Descartado por ahora.
- **C. Solo en el teléfono del planillero.** El rival no ve nada en vivo y, si el teléfono se apaga, se pierde todo. Descartado porque va contra la confianza entre equipos.

## Objetivos

1. Guardar el inicio real, el entretiempo y el final de cada partido firmado.
2. Mostrar a los miembros de los dos equipos, y al árbitro:
   - el cronómetro y el periodo;
   - el marcador;
   - la lista de goles con su minuto.
3. Al terminar, dejar listos y prellenados el reporte de marcador y la planilla de cada equipo, para confirmarlos.

## Lo que no se hace (por ahora)

- No hay pausa del cronómetro dentro de un tiempo. Los minutos de descuento se ven como «45+2'».
- No hay tarjetas, cambios ni faltas: solo goles.
- No hay avisos push por cada gol. Solo se avisa del inicio y del final.
- El partido en vivo no es público: solo lo ven los dos equipos y el árbitro.
- No se recalcula la ventana del check-in con el inicio real. Puede ser un sprint posterior.

## Lo que sería un fracaso aunque funcione

- **Un solo lado decide el resultado.** El modo en vivo nunca confirma un marcador solo: cada equipo confirma, como hoy.
- **El partido queda «en vivo» para siempre** porque el planillero se fue.
- **El cronómetro de un teléfono marca distinto al de otro.** Todos calculan desde la misma hora del servidor.

## Reglas (decisiones de Claude marcadas con [DECISIÓN])

- **Quién puede iniciar:**
  - el planillero, que es el árbitro asignado (`referee_assignment` activo) o, si no hay, cualquier staff del día del local;
  - [DECISIÓN] si a los **15 minutos** de la hora pactada nadie lo ha iniciado, también puede hacerlo el staff del visitante, para que el partido no dependa de un solo equipo.
  - Quien inicia queda como planillero visible: «Planillero: Nombre».
  - Si el planillero es staff, cualquier otro staff del mismo equipo puede seguir manejando el cronómetro. Cada acción queda en la auditoría con su nombre.
- **Cuándo se puede iniciar:** [DECISIÓN] desde 30 minutos antes hasta 3 horas después de la hora pactada, solo en partidos firmados y no cancelados. Un partido tiene como máximo un registro en vivo.
- **Modo:** se elige al iniciar: `HALVES_45`, `HALVES_25` o `FREE`. [DECISIÓN] Por omisión, 25 en fútbol 5 y 45 en las demás modalidades.
- **Secuencia con tiempos:**
  1. Iniciar: empieza el primer tiempo.
  2. Fin del primer tiempo: entretiempo.
  3. Iniciar segundo tiempo.
  4. Terminar partido.

  Al pasar los minutos del tiempo, el reloj no se detiene: muestra el descuento («45+2'») hasta que el planillero cierre el tiempo.
- **Secuencia libre:** Iniciar → Terminar partido. [DECISIÓN] Hay un botón opcional «Entretiempo»:
  - si se usa, la app separa la duración del primer y del segundo tiempo;
  - si no, muestra solo la duración total.
- **Goles:**
  - Los anota el staff de cada equipo para su propio equipo. El planillero árbitro puede anotarlos para los dos.
  - Cada gol lleva el jugador (de la convocatoria o la plantilla, o «sin asignar»), el tipo de gol opcional y el minuto. El minuto lo calcula el servidor a partir del inicio del periodo.
  - Solo se anotan goles mientras el partido corre o en el entretiempo.
  - [DECISIÓN] Quien anotó un gol, o el planillero, puede quitarlo antes de terminar. Queda en la auditoría.
- **Final:**
  - Al terminar, el registro queda `ENDED`, con la duración de cada tiempo, y ya no cambia.
  - En la pantalla del partido, «Reportar resultado» y la planilla aparecen prellenados con el marcador y los goleadores en vivo. Cada equipo confirma con un toque, usando los servicios actuales de reporte y planilla.
  - Si un equipo cambia algo antes de confirmar, aplica la regla de siempre: si no coinciden, queda en disputa.
  - Con el partido en vivo terminado se puede reportar aunque no haya llegado la hora pactada, si empezó antes.
- **Abandono:** [DECISIÓN] si nadie lo termina, a las **4 horas** del inicio se cierra solo como terminado. La hora de cierre es la del último gol o la del límite, y queda marcado «cerrado automáticamente». La auditoría lo registra a nombre del sistema. [DECISIÓN] No hace falta un proceso programado: el cierre se resuelve en la siguiente consulta o acción sobre ese partido, con la misma lógica en el GET y en los POST.
- **Acceso del árbitro:** el árbitro asignado no es miembro de ningún equipo. [DECISIÓN] El acceso al partido en vivo se decide con una función propia (`live_access`): miembro de uno de los equipos o árbitro asignado. Un usuario sin acceso recibe 404, como en el resto de los partidos.
- **Auditoría con hash encadenado** (`record_event`):
  - LIVE_STARTED, LIVE_HALF_TIME, LIVE_SECOND_HALF, LIVE_ENDED y LIVE_AUTO_ENDED;
  - LIVE_GOAL_ADDED y LIVE_GOAL_REMOVED.
- **Concurrencia:** cada acción bloquea la fila del contrato (FOR UPDATE), como el reporte de resultado. Dos «Iniciar» al mismo tiempo dejan un solo registro: un índice único por contrato. Hay una prueba de concurrencia en PostgreSQL.
- **Avisos push:** a los miembros de ambos equipos cuando empieza («Empezó tu partido…») y cuando termina («Terminó: confirma el marcador»).

## Datos (propuesta para el constructor)

- **`match_live`:**
  - id, contract_id (único), mode, started_by;
  - first_half_start, first_half_end, second_half_start, ended_at;
  - auto_ended, created_at.
- **`match_live_goal`:**
  - id, live_id, team_id, scorer_id (puede ser nulo), kind (puede ser nulo);
  - period (1 o 2), minute, added_minute;
  - recorded_by, recorded_at, removed_at, removed_by.
- **Migración 0021**, generada automáticamente y revisada.

## API

- `GET /api/v1/contracts/{id}/live`: estado completo.
  - Incluye `server_now`, para corregir la diferencia de reloj de cada teléfono.
  - Indica qué puede hacer quien consulta: `can_control`, `can_score_for`.
- `POST /contracts/{id}/live/start` con `{mode}`.
- `POST /contracts/{id}/live/half-time`, `/second-half` y `/end`.
- `POST /contracts/{id}/live/goals` con `{team_id, scorer_id?, kind?}`.
- `POST /live-goals/{id}/remove`.

## App

- **`ContractScreen`:** píldora arriba a la derecha.
  - Antes de empezar: «En vivo», con contorno, solo para quien puede iniciar.
  - Mientras corre: «● En vivo 23'», con punto neón, visible para todos.
  - Al terminar: «Terminado».
- **Pantalla nueva `LiveMatchScreen`:**
  - cronómetro grande, periodo y marcador;
  - lista de goles («23' Juan Pérez · Chuchuwaza»);
  - botones de control para el planillero;
  - «+ Gol» por equipo, con selector de jugador y tipo;
  - «Planillero: Nombre».
- **Consulta al servidor:** cada 4 segundos mientras la pantalla está abierta, igual que el chat. El cronómetro se dibuja cada segundo en el teléfono a partir de `server_now`.
- **Capas:** `domain/liveModels.ts` (cálculo del reloj y los minutos, con pruebas), `services/liveApi.ts`, `controllers/useLiveMatch.ts`, y `ui/`.
- **Diseño:** primero en el lienzo, una mesa de trabajo «Partido en vivo» junto a Partido, para que el dueño la vea antes de construirla.

## Lo que queda al constructor

- Cómo se ve cada botón dentro de la paleta «Neón de día».
- La forma exacta de las respuestas y de los códigos de error. Los errores siguen el estilo actual: `LIVE_NOT_STARTED`, `LIVE_ALREADY_ENDED`, `LIVE_NOT_CONTROLLER`, etc.
- Cómo prellenar el reporte y la planilla sin duplicar la lógica de `result_service` y `lineup_service`.
