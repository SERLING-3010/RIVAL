# Láminas de leyenda — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** las 8 láminas de leyenda, cada una con 10 objetivos y su avance:
- se entregan solas al cumplir los 10;
- se pueden mostrar en la vitrina;
- en la app se animan con sombreadores Skia.

**Arquitectura:**
- **Registro de partido:** un `LegendRecord` por partido confirmado del jugador. Se arma en `legend_history` con la línea de tiempo en vivo, solo cuando es válida.
- **Objetivos:** son funciones puras (`list[LegendRecord]` + contexto → `Progress`), en un archivo por cada dos láminas.
- **Entrega:** `legend_service` calcula el avance y entrega las láminas con `special_card_service.award` (códigos `LEYENDA_*`). Lo llama `card_queries.face`, así se recalcula al abrir la ficha y después de cada resultado.
- **App:** un componente Skia por lámina. Cada uno tiene un `RuntimeEffect` animado con el reloj de Reanimated.

**Tecnologías:** FastAPI, SQLAlchemy y Alembic; Expo 58 con `@shopify/react-native-skia` 2.14 y `react-native-reanimated` 4.7, las dos incluidas en Expo Go.

**Diseño:** `docs/superpowers/specs/2026-11-30-laminas-especiales-design.md`. Es la fuente de los 80 objetivos y sus definiciones medibles.

## Restricciones globales

- **Archivos y tipos:** máximo 150 líneas por archivo de código; cero `any`; `import type` para tipos.
- **Capas:** backend en `domain/ persistence/ services/ api/`; app en `src/domain/ src/services/ src/controllers/ src/ui/`.
- **Idioma:** español en mensajes y documentos; inglés en identificadores y commits. Los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Códigos:** `LEYENDA_FUEGO`, `LEYENDA_HIELO`, `LEYENDA_RAYO`, `LEYENDA_TITAN`, `LEYENDA_HURACAN`, `LEYENDA_VENENO`, `LEYENDA_FANTASMA` y `LEYENDA_ECLIPSE`. `SpecialCard.code` es `String(20)`; `LEYENDA_FANTASMA` tiene 16 caracteres.
- **Requisitos de entrega:**
  - media de 85 o más (`LEGEND_MIN_MEDIA = 85`) al cumplir el décimo objetivo; después no se pierde;
  - Titán, además, posición ARQ o DEF;
  - no se compra, no sube atributos y suma +40 al valor de mercado, porque entra en `len(have)` de `card_queries`.
- **Qué partidos cuentan:**
  - solo los partidos confirmados con el jugador en la planilla;
  - los objetivos «en vivo» solo usan partidos con `MatchLive` terminado y marcador en vivo igual al confirmado;
  - las rachas de «seguidos» exigen 3 rivales distintos (`feat_rules.MIN_RIVALS`), salvo En Llamas 1, que exige 4.

## Puntos a revisar

1. **Partido sin línea en vivo válida** (marcador en vivo distinto del confirmado, o sin en vivo): los objetivos «en vivo» lo ignoran y los demás sí lo cuentan. Prueba en la tarea 4 (`test_live_mismatch_ignored`).
2. **Partidos viejos sin `match_rating`:** Matagigantes, Escalada y «mayor nivel de su ciudad» los ignoran sin fallar. Prueba en la tarea 3 (`test_levels_missing_are_skipped`).
3. **Modo libre (sin `half_minutes`):** los objetivos de «últimos 5 o 10 minutos» y «descuento» lo ignoran; los demás objetivos en vivo sí lo usan. Prueba en la tarea 2 (`test_free_mode_has_no_stoppage`).
4. **Jugador con una lámina ya ganada cuya media baja de 85:** la conserva. Prueba en la tarea 5 (`test_kept_after_media_drop`).
5. **Teléfono con «reducir movimiento»:** la carta queda quieta, sin reloj animado. Prueba en la tarea 7 (`renders still with reduce motion`).

---

## Sprint 42 — backend

### Tarea 1: Nivel de los equipos en cada partido (`match_rating`)

**Archivos:**
- Crear: `backend/app/persistence/models_match_rating.py` con `MatchRating`:
  - `contract_id` (PK, FK);
  - `host_before`, `guest_before`, `host_after` y `guest_after` (float);
  - `rated_at`.
- Registrar el modelo en `database.load_models`.
- Crear la migración `0022_match_rating.py`: autogenerada con `--rev-id 0022` y revisada.
- Modificar `backend/app/services/settlement_service.py`: al aplicar el nivel, insertar una fila `MatchRating` con los valores antes y después. Si ya existe, no la duplica.
- Prueba: `backend/tests/services/test_match_rating.py`.

**Interfaces que produce:**
- `MatchRating`.
- `match_rating_service.levels(ctx, contract_ids: list[int]) -> dict[int, MatchRating]`, en `backend/app/services/match_rating_service.py`.

- [ ] **Escribir la prueba que falla.** `test_snapshot_on_confirm`: al confirmar un resultado 2-1, la fila tiene `host_before == guest_before == 1500` y `host_after > 1500 > guest_after`. Después, `levels(ctx, [cid])[cid].host_after` coincide con `TeamRating` del local.
- [ ] **Verla fallar:** `python -m pytest tests/services/test_match_rating.py -v` → FAIL (no existe el módulo).
- [ ] **Implementar.** Generar la migración contra una base SQLite temporal con `alembic upgrade head` y luego `revision --autogenerate`.
- [ ] **Verla pasar:** la prueba nueva y `tests/test_migrations.py`.
- [ ] **Commit:** `Record team levels for each confirmed match`.

### Tarea 2: Registro de partido y línea de tiempo (dominio)

**Archivos:**
- Crear: `backend/app/domain/legend_record.py`.
- Prueba: `backend/tests/domain/test_legend_record.py`.

**Interfaces que produce:**
```python
@dataclass(frozen=True)
class GoalEvent:
    mine_team: bool      # gol de mi equipo
    by_me: bool          # lo hizo este jugador
    period: int          # 1 o 2
    minute: int          # minuto acumulado, como en LiveGoalView (el 2.º tiempo sigue la cuenta)
    added: int           # minutos de descuento
    kind: str | None     # tipo confirmado por el rival, si lo hay

@dataclass(frozen=True)
class LegendRecord:
    contract_id: int; played_at: datetime; team_id: int; opponent_id: int; away: bool
    opponent_neighborhood: str; same_city: bool
    goals: int; scored: int; conceded: int; result: str           # W, D o L
    kinds: dict[str, int]; stars_avg: float | None
    cup_id: int | None; cup_round: int | None; cup_final: bool; cup_champion: bool  # mi equipo ganó esa copa
    as_guest: bool                                                 # refuerzo o préstamo
    my_level_before: float | None; opp_level_before: float | None; my_level_after: float | None
    opp_city_top: bool                                             # el rival era el de mayor nivel de la ciudad
    half_minutes: int | None                                       # None en modo libre
    timeline: tuple[GoalEvent, ...] | None                         # None si no hay en vivo válido
    half_time: tuple[int, int] | None                              # (mío, del rival) al descanso
```
Funciones puras:
- `winning_goal(r) -> GoalEvent | None`: el gol de mi equipo que deja la ventaja que ya no se empata, solo si `result == "W"`.
- `tie_breakers(r) -> list[GoalEvent]`: goles **míos** que pasan de empate a ventaja.
- `equalizers(r) -> list[GoalEvent]`: goles **míos** que pasan de perder a empate.
- `max_deficit(r) -> int`.
- `in_stoppage(e, r) -> bool`: `period == 2` y `added > 0`. Siempre es False si `half_minutes` es None.
- `in_last(e, r, n) -> bool`: `period == 2` y (`added > 0` o `minute > 2 * half_minutes - n`). Siempre es False si `half_minutes` es None.

- [ ] **Escribir las pruebas que fallan:**
  - `test_winning_goal`: con la secuencia 1-0, 1-1, 2-1 (yo), 3-1, el gol ganador es el 2-1.
  - `test_tie_breakers_and_equalizers`.
  - `test_max_deficit`: con 0-3, 4-3 da 3.
  - `test_free_mode_has_no_stoppage`: `half_minutes=None` → `in_stoppage` e `in_last` dan False.
- [ ] **Verlas fallar, implementar, verlas pasar.**
- [ ] **Commit:** `Add legend match record and timeline helpers`.

### Tarea 3: Los 80 objetivos (dominio)

**Archivos:**
- Crear: `backend/app/domain/legend_rules.py` con:
  - `LegendContext(records: list[LegendRecord], month_awards: set[str], team_matches: dict[int, list[int]], position: str | None)`;
  - `Objective(title: str, live: bool, measure: Callable[[LegendContext], Progress])`;
  - `Legend(code: str, title: str, objectives: tuple[Objective, ...], positions: frozenset[str] | None)`;
  - ayudas sobre `feat_rules`: `streak_where`, `count_where`, `window_days(records, days, metric, target)`, `distinct(records, pred, key, target)`.

  `month_awards` son los meses («2026-11») con carta «Jugador del Mes». `team_matches` lleva, para cada equipo, sus partidos confirmados en orden; sirve para «Sombra».
- Crear un archivo por cada dos láminas, cada uno con sus `Legend` y los 10 `Objective` exactos de la sección «Objetivos» del diseño, en el mismo orden:
  - `backend/app/domain/legend_fire_ice.py`: `FUEGO` y `HIELO`;
  - `legend_storm_titan.py`: `RAYO` y `TITAN` (`positions={"ARQ","DEF"}`);
  - `legend_hurricane_venom.py`: `HURACAN` y `VENENO`;
  - `legend_ghost_eclipse.py`: `FANTASMA` y `ECLIPSE`.
- Crear `backend/app/domain/legends.py`:
  - `ALL: tuple[Legend, ...]` con las 8, en el orden del lienzo;
  - `CODES`;
  - `progress(ctx: LegendContext) -> list[tuple[Legend, list[Progress]]]`.
- Pruebas: un archivo por cada dos láminas, `backend/tests/domain/test_legend_<par>.py`. Cada uno tiene una prueba parametrizada por objetivo, con el nombre `test_<codigo>_<n>`. Construyen la lista mínima de `LegendRecord` (ayuda `rec(**kw)` en `tests/domain/legend_helpers.py`) que **cumple** la meta, y otra a la que le falta uno, que **no** la cumple.

**Interfaces que produce:** `legends.ALL`, `legends.CODES` y `legends.progress`.

- [ ] **Escribir las 80 pruebas parametrizadas que fallan**, con los valores exactos del diseño: 8 partidos, 4 rivales, 10 min, 30 días, 200 puntos…
- [ ] **Agregar `test_levels_missing_are_skipped`:** Matagigantes con `opp_level_before=None` no cuenta.
- [ ] **Verlas fallar**, porque los módulos no existen.
- [ ] **Implementar** los cinco archivos. Ninguno puede pasar de 150 líneas: si una pareja no cabe, se separa una lámina por archivo.
- [ ] **Verlas pasar:** `python -m pytest tests/domain -q`.
- [ ] **Commit:** `Add the eighty legend card objectives`.

### Tarea 4: Historial del jugador para las láminas

**Archivos:**
- Crear: `backend/app/services/legend_history.py` con `context(ctx, user_id: int) -> LegendContext`. Se apoya en la consulta de `feat_history.played` y agrega:
  - el lado y el barrio del rival;
  - la copa (`CupMatch` por `contract_id`, `round == LeagueCup.rounds` es la final, `champion_team_id`);
  - si jugó como refuerzo (`MatchGuest` ACTIVE) o préstamo (`PlayerLoan` ACTIVE);
  - los niveles, sacados de `match_rating_service.levels`;
  - `opp_city_top`: entre los equipos activos de la ciudad del rival, el rival tenía el mayor `before` de los partidos de esa fecha. Si no hay datos, False;
  - la línea de tiempo: `MatchLive` terminado, marcador en vivo igual al confirmado, goles no anulados en orden. `kind` se toma de los `GoalClaim` CONFIRMED del goleador, en orden;
  - el marcador al descanso: goles con `period == 1`;
  - `month_awards`: los `EventCard` con código de Jugador del Mes, por `period_key`;
  - `team_matches`.
- Prueba: `backend/tests/services/test_legend_history.py`.

- [ ] **Escribir las pruebas que fallan:**
  - `test_record_fields`: un partido de visitante confirmado tiene `away=True`, `opponent_neighborhood` y `as_guest=False`.
  - `test_live_timeline_used`: un partido en vivo con dos goles, marcador igual al confirmado, da `timeline` con 2 eventos y `half_time`.
  - `test_live_mismatch_ignored`: si el marcador en vivo es distinto del confirmado, `timeline is None`.
  - `test_guest_flag`: con un refuerzo ACTIVE, `as_guest=True`.
- [ ] **Verlas fallar, implementar** (si pasa de 150 líneas, separar `legend_timeline.py`) **y verlas pasar.**
- [ ] **Commit:** `Build legend match history from confirmed matches`.

### Tarea 5: Avance, entrega, API y vitrina

**Archivos:**
- Crear: `backend/app/services/legend_service.py` con:
  - `LegendGoalView(title, live, current, target, done)`;
  - `LegendView(code, title, earned_at, goals: list[LegendGoalView], eligible: bool)`;
  - `refresh(ctx, user_id, card_media: int, position: str | None) -> list[LegendView]`: calcula el avance y entrega con `special_card_service.award` las láminas con los 10 objetivos hechos, media de 85 o más y posición válida.
- Modificar `backend/app/services/card_queries.py`: en `face`, llamar `legend_service.refresh(...)` **antes** de `special_card_service.award`, así `have` ya incluye las láminas para el valor de mercado.
- Modificar `backend/app/domain/special_cards.py`: `best()` ignora los códigos `LEYENDA_*`. Ya filtra por `CODES`; hay que confirmarlo con una prueba.
- Modificar `backend/app/services/showcase_service.py`:
  - agregar `"LEGEND"` a `KINDS`;
  - `_owns` con `LEGEND`: `ref in legends.CODES` y existe la `SpecialCard`.
- Crear `backend/app/api/routes_legends.py` con `GET /api/v1/users/{user_id}/leyendas` → `list[LegendOut]`. Lo puede ver cualquier usuario con sesión, como la ficha. Registrarlo en `main.py`.
- Pruebas: `backend/tests/services/test_legend_service.py` y `backend/tests/api/test_api_legends.py`.

- [ ] **Escribir las pruebas que fallan:**
  - `test_awarded_when_all_done`: con un contexto falso donde los 10 objetivos de `FUEGO` están hechos y la media es 86, queda una `SpecialCard("LEYENDA_FUEGO")`. Hay que usar `monkeypatch` sobre `legend_history.context`.
  - `test_not_awarded_below_media`: con media 84 no se entrega.
  - `test_titan_needs_position`: con DEL no se entrega, aunque los 10 estén hechos.
  - `test_kept_after_media_drop`: una lámina ya ganada se queda aunque la media baje a 70.
  - `test_showcase_legend`: `choose(..., "LEGEND", "LEYENDA_FUEGO")` funciona si la tiene y falla si no.
  - `test_api_legends`: la API devuelve 8 láminas con 10 objetivos cada una.
- [ ] **Verlas fallar, implementar y verlas pasar.** Después, la suite completa `python -m pytest -q` → sin fallos.
- [ ] **Commit:** `Award legend cards and expose their progress`.

## Sprint 43 — app

### Tarea 6: Modelos, API y controlador

**Archivos:**
- Crear: `mobile/src/domain/legendModels.ts` con:
  - los tipos `LegendCode`, `LegendGoal` y `Legend`, iguales a `LegendOut`;
  - `LEGEND_LOOK: Record<LegendCode, { title: string; tag: string; ink: string; halo: string; accent: string }>`, con los colores del lienzo;
  - `legendProgress(l: Legend) -> { done: number; total: 10 }`.
- Crear: `mobile/src/services/legendApi.ts` con `legendApi.forUser(token, userId)`.
- Crear: `mobile/src/controllers/useLegends.ts` con `useLoader`.
- Modificar: `mobile/src/domain/showcaseModels.ts` para que las opciones `LEGEND` salgan de las láminas ganadas; y `Showcase['kind']` para que incluya `'LEGEND'`.
- Prueba: `mobile/tests/legends.test.ts`, agregada al script `test` de `package.json`.

- [ ] **Escribir las pruebas que fallan:**
  - `legendProgress` cuenta los objetivos hechos;
  - `showcaseOptions` incluye `{ kind: 'LEGEND', ref: 'LEYENDA_FUEGO' }` solo si está ganada.
- [ ] **Verlas fallar, implementar y verlas pasar:** `npx tsc --noEmit` y `npm test`.
- [ ] **Commit:** `Add legend card models and API client`.

### Tarea 7: Lienzo Skia animado

**Archivos:**
- Instalar con `npx expo install @shopify/react-native-skia react-native-reanimated`. Instala las versiones que trae Expo 58.
- Configurar el plugin de Reanimated en `babel.config.js`, si `babel-preset-expo` no lo incluye ya.
- Crear `mobile/jest.setup` o el mock que haga falta (`@shopify/react-native-skia/jestSetup`) para que jest no cargue código nativo.
- Crear: `mobile/src/ui/legend/LegendCanvas.tsx` con `LegendCanvas({ sksl, width, height, colors })`:
  - compila el sombreador con `Skia.RuntimeEffect.Make(sksl)`;
  - lo dibuja en un `<Canvas>` recortado con la silueta de la carta (el mismo camino que `SHAPE` del lienzo, escalado);
  - le pasa el uniforme `time` desde `useClock()` de Reanimated;
  - con `useReducedMotion()` en true, `time` queda fijo en 2,5 s.
- Prueba: `mobile/__tests__/LegendCanvas.test.tsx`.

- [ ] **Escribir la prueba que falla:** `renders still with reduce motion` renderiza sin errores con un sombreador mínimo y el mock de Skia.
- [ ] **Verla fallar, implementar y verla pasar.**
- [ ] **Commit:** `Add animated Skia canvas for legend cards`.

### Tarea 8: Los 8 sombreadores y la carta

**Archivos:**
- Crear: `mobile/src/ui/legend/shaders/<codigo>.ts`, cada uno con `export const SKSL: string`. Cada sombreador usa un ruido de valor en 2D (`hash` + `noise` + `fbm`, 4 octavas) y el uniforme `time`:
  - **FUEGO:** fbm que sube, más brasa en los bordes;
  - **HIELO:** escarcha que crece con `smoothstep` del tiempo desde las esquinas, grietas por umbral de fbm, y un temblor que se aplica al contenedor en la tarea 9;
  - **RAYO:** rayos por umbral de ruido 1D con destello periódico;
  - **TITAN:** piedra (fbm) y grietas doradas que pulsan;
  - **HURACAN:** coordenadas polares que giran con el tiempo;
  - **VENENO:** nivel de líquido con onda senoidal más fbm, y gotas;
  - **FANTASMA:** niebla fbm que se desplaza, con alfa que sube y baja;
  - **ECLIPSE:** disco que pasa frente a un sol, con un anillo de corona que depende de la distancia.
- Crear: `mobile/src/ui/legend/LegendCard.tsx` con `LegendCard({ code, media, position, name, attributes })`:
  - `LegendCanvas` con el SKSL de su código;
  - encima, el texto en RN con contorno (`textShadow*`) para que se lea;
  - etiqueta y lema de `LEGEND_LOOK`.
- Prueba: `mobile/__tests__/LegendCard.test.tsx` renderiza las 8 sin errores y muestra el título de cada una.

- [ ] **Escribir la prueba que falla, verla fallar, implementar y verla pasar.** Los sombreadores se compilan en el teléfono; en jest se usa el mock.
- [ ] **Commit:** `Add the eight legend card shaders`.

### Tarea 9: Pantalla de láminas, vitrina y ficha

**Archivos:**
- Crear: `mobile/src/ui/screens/LegendsScreen.tsx`:
  - las 8 láminas, cada una con su carta animada (la de ejemplo es la del propio jugador) y «n de 10»;
  - al tocar una, se despliegan sus 10 objetivos con su avance, con la marca «en vivo» y una ✓ en los cumplidos;
  - las ganadas muestran «Ganada el …».
- Ruta `{ name: 'legends', userId }` y un acceso «Láminas de leyenda» en la ficha del jugador. Solo es un botón nuevo en `PlayerCardScreen`; si pasa de 150 líneas, va en un componente aparte.
- `ShowcaseFoil` y la carta del jugador con vitrina `LEGEND` dibujan `LegendCard`. En `HIELO`, el contenedor tiembla al final de cada ciclo, con una animación de Reanimated de 6 s.
- Prueba: `mobile/__tests__/Legends.test.tsx`:
  - muestra las 8 con «0 de 10»;
  - al tocar En Llamas aparecen sus 10 objetivos;
  - una ganada muestra «Ganada».

- [ ] **Escribir la prueba que falla, verla fallar, implementar y verla pasar:** `npx tsc --noEmit` y `npm test`.
- [ ] **Commit:** `Add legends screen and legend showcase`.

### Tarea 10: Cierre

- [ ] **Documentar** en `docs/sprint-42.md` y `docs/sprint-43.md`: qué se hizo, las decisiones, las pruebas con su resultado y lo que queda pendiente.
- [ ] **Base del teléfono:** `create_all` de `match_rating`.
- [ ] **Suites completas:**
  - backend en SQLite y en PostgreSQL (`dev_tools/local_pg.py`, en segundo plano);
  - app con `tsc` y `npm test`.
- [ ] **Revisión final** de la rama con un revisor independiente, y arreglos con su prueba.
- [ ] **Prueba en el iPhone (dueño):** las 8 animaciones en Expo Go.
- [ ] **Commit:** `Document Sprints 42 and 43`.
