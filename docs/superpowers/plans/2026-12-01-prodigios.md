# Prodigios — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** las 7 cartas Prodigio, cada una con 15 desafíos, el karma Héroe o Villano del jugador, la entrega automática y las cartas animadas definitivas en la app.

**Arquitectura:**
- **Backend:** reutiliza el motor de las láminas de leyenda.
  - `ProdigyContext` hereda de `LegendContext` y le suma los datos de otras familias.
  - Los desafíos son `Objective` y `Legend` del mismo motor, en un archivo por poder.
  - El karma es una función pura sobre los registros.
  - `prodigy_service` entrega las cartas como `SpecialCard` (`PRODIGIO_*`).
- **App:** los prototipos de `mobile/src/ui/prodigy/` pasan a ser los componentes definitivos.

**Tecnologías:** FastAPI, SQLAlchemy, pytest; Expo 58, Skia 2.14, Reanimated 4.7.

**Diseño:** `docs/superpowers/specs/2026-12-01-prodigios-design.md`. Los 105 desafíos exactos están en el lienzo (mesas «Prodigios», incluida «Holograma»); su lista literal está en `C:/Users/User/AppData/Local/Temp/claude/55ffb118820e7eef/d2dcc58b-e455-4133-92c4-4996069c788a/scratchpad/prodigios_gen.py` (`POWERS[i]["goals"]`, en orden), y cada tarea la copia en su archivo.

## Restricciones globales

- **Código:**
  - máximo 150 líneas por archivo, sin `any`, con `import type`;
  - capas del proyecto;
  - comentarios en español;
  - los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Códigos y media mínima:**

  | Código | Media |
  |---|---|
  | `PRODIGIO_VOLTAJE` | 95 |
  | `PRODIGIO_ESCARCHA` | 95 |
  | `PRODIGIO_BRASA` | 96 |
  | `PRODIGIO_CENIZA` | 96 |
  | `PRODIGIO_NEON` | 97 |
  | `PRODIGIO_HORMIGON` | 97 |
  | `PRODIGIO_HOLOGRAMA` | 97 |

  La media se mide al completar el desafío 15. Después la carta no se pierde.
- **Posición:** cualquiera puede ganarlas (`positions=None`).
- **Karma, últimos 30 partidos confirmados:**
  - **Héroe +1 por:**
    - check-in;
    - media de estrellas recibidas ≥ 4;
    - jugar como refuerzo o préstamo;
    - convocatoria ACEPTADA a la que fue (está en la planilla).
  - **Héroe −5** por cada sanción cuya fecha cae entre el primer y el último partido de la ventana.
  - **Villano +1 por:**
    - victoria por 4 o más;
    - remontada (ganar o empatar habiendo estado abajo, con `timeline` válido);
    - gol propio en el descuento (en vivo);
    - hat-trick;
    - victoria contra un rival al que ya había vencido antes.
  - Gana el lado con más puntos; con empate o sin partidos, Héroe. El color sigue al karma actual.
- **Antitrampa:** las mismas reglas de las láminas de leyenda (`legend_counts`, `streak_where`, en vivo válido). Ningún desafío premia una conducta sancionable.
- **Cálculo:** el avance y la entrega se calculan en la ficha solo con media ≥ 95. `GET /users/{id}/prodigios` siempre muestra el avance.

## Puntos a revisar

1. **Jugador sin partidos:** karma Héroe 0 · 0, sin error. Prueba en la tarea 1 (`test_no_matches_is_hero`).
2. **Sanción fuera de la ventana de 30 partidos:** no resta. Prueba en la tarea 1 (`test_old_sanction_ignored`).
3. **Media que baja después de ganar:** conserva la carta. Prueba en la tarea 5 (`test_kept_after_media_drop`).
4. **Karma que cambia después de ganar:** la carta no se pierde y cambia de color. Prueba en la tarea 5 (`test_color_follows_karma`).
5. **«Reducir movimiento»:** todas las cartas quedan quietas. Prueba en la tarea 7 (`still under reduced motion`).

---

## Sprint 44 — backend

### Tarea 1: Karma

**Archivos:**
- Crear `backend/app/domain/prodigy_karma.py` con:
  - `KarmaMatch(checked_in: bool, stars_avg: float | None, as_guest: bool, attended_callup: bool, margin: int, comeback: bool, stoppage_goal: bool, hat_trick: bool, beat_again: bool)`;
  - `Karma(hero: int, villain: int, side: str)`, donde `side` es `"HEROE"` o `"VILLANO"`;
  - `karma(matches: list[KarmaMatch], sanctions: int) -> Karma`, que usa solo los últimos 30.
- Crear `backend/app/services/prodigy_karma_service.py` con `for_user(ctx, user_id: int, records: list[LegendRecord]) -> Karma`. Arma los `KarmaMatch` así:
  - check-in: `MatchCheckIn`;
  - convocatoria: `CallUp` con estado aceptado y el jugador en la planilla;
  - `comeback`, `stoppage_goal` y `beat_again`: desde el registro y su `timeline` (`max_deficit`, `in_stoppage`);
  - sanciones: los registros de sanción del usuario con fecha dentro de la ventana (revisar el nombre del modelo en `models_moderation.py`).
- Pruebas: `backend/tests/domain/test_prodigy_karma.py` y `backend/tests/services/test_prodigy_karma_service.py`.

- [ ] **Escribir las pruebas que fallan:**
  - `test_hero_points`;
  - `test_villain_points`;
  - `test_tie_is_hero`;
  - `test_no_matches_is_hero`;
  - `test_only_last_30`;
  - `test_sanction_minus_five`;
  - `test_old_sanction_ignored`;
  - `test_callup_needs_attendance`.
- [ ] **Verlas fallar, implementar, verlas pasar y hacer commit:** `Add prodigy karma`.

### Tarea 2: Contexto Prodigio

**Archivos:**
- Crear `backend/app/domain/prodigy_rules.py` con `ProdigyContext(LegendContext)`, un dataclass con valores por omisión:
  - `once_anio: int`: cartas `ONCE_ANIO`;
  - `feat_cards: int`: cartas `FeatCard`;
  - `legends_owned: frozenset[str]`: códigos `LEYENDA_*`;
  - `month_counts: dict[str, int]`: meses con «Jugador del Mes».

  El archivo trae además las ayudas que falten para los desafíos de los 6 poderes, sin duplicar las de `legend_rules` ni las de `legend_counts`.
- Crear `backend/app/services/prodigy_history.py` con `context(ctx, user_id: int) -> ProdigyContext`. Llama a `legend_history.context` y le agrega esos cuatro datos.
- Prueba: `backend/tests/services/test_prodigy_history.py`. Comprueba que el contexto lleva los registros de las leyendas y los cuatro datos nuevos.

- [ ] **Escribir las pruebas que fallan, verlas fallar, implementar, verlas pasar y hacer commit:** `Add prodigy context`.

### Tarea 3: Desafíos de Voltaje, Escarcha y Brasa (45)

**Archivos:**
- Crear `backend/app/domain/prodigy_voltaje.py`, `prodigy_escarcha.py` y `prodigy_brasa.py`. Cada uno define un `Legend` con su código, su título y sus 15 `Objective` en el orden del lienzo, con las mismas marcas «en vivo».
- Crear `backend/app/domain/prodigies.py` con:
  - `ALL`, que esta tarea deja con 3 cartas y la tarea 4 completa a 6;
  - `MIN_MEDIA: dict[str, int]`;
  - `CODES`;
  - `progress(ctx: ProdigyContext)`.
- Pruebas: `backend/tests/domain/test_prodigy_voltaje_escarcha_brasa.py`. Son parametrizadas, con un caso que cumple y otro al que le falta un elemento por desafío (ids `voltaje_1` …). Usan las ayudas de `tests/domain/legend_helpers.py` y rivales variados.

- [ ] **Escribir las 45 pruebas que fallan, verlas fallar, implementar, verlas pasar y hacer commit:** `Add Voltaje, Escarcha and Brasa challenges`.

### Tarea 4: Desafíos de Ceniza, Neón, Hormigón y Holograma (60)

**Archivos:**
- Crear `backend/app/domain/prodigy_ceniza.py`, `prodigy_neon.py`, `prodigy_hormigon.py` y `prodigy_holograma.py`, igual que en la tarea 3.
- Completar `prodigies.ALL` con las 7 cartas.
- Pruebas: `backend/tests/domain/test_prodigy_ceniza_neon_hormigon.py` y `test_prodigy_holograma.py`.

- [ ] **Escribir las 60 pruebas que fallan, verlas fallar, implementar, verlas pasar y hacer commit:** `Add Ceniza, Neón, Hormigón and Holograma challenges`.

### Tarea 5: Avance, entrega, API y vitrina

**Archivos:**
- Crear `backend/app/services/prodigy_service.py` con:
  - `ProdigyGoalView`;
  - `ProdigyView(code, title, min_media, earned_at, goals)`;
  - `ProdigyPage(karma: Karma, cards: list[ProdigyView])`;
  - `refresh(ctx, user_id, card_media: int) -> ProdigyPage`, que entrega con `special_card_service.award` las cartas con los 15 desafíos hechos y media ≥ `MIN_MEDIA[code]`.
- En `card_queries.face`, llamar `prodigy_service.refresh` antes de `award`, solo cuando la media es ≥ 95.
- En `special_cards.best`, ignorar los códigos `PRODIGIO_*`, con una prueba.
- En `showcase_service`, agregar el tipo `"PRODIGY"`: es dueño si `ref in prodigies.CODES` y tiene la `SpecialCard`.
- Crear `backend/app/api/routes_prodigies.py` con `GET /api/v1/users/{user_id}/prodigios`, que devuelve `{karma: {hero, villain, side}, cards: [...]}`. Registrarlo en `main.py`.
- Pruebas:
  - `test_awarded_at_min_media`: Neón se entrega con 97 y no con 96;
  - `test_kept_after_media_drop`;
  - `test_color_follows_karma`: la API devuelve el lado actual y la carta sigue ganada;
  - `test_face_skips_below_95`;
  - `test_showcase_prodigy`;
  - `test_api_prodigies`: 7 cartas con 15 desafíos cada una.
- [ ] **Escribir las pruebas que fallan, verlas fallar, implementar, verlas pasar y correr la suite completa. Commit:** `Award prodigy cards and expose karma`.

## Sprint 45 — app

### Tarea 6: Modelos, API y vitrina

- Crear `mobile/src/domain/prodigyModels.ts` con:
  - los tipos `ProdigyCode`, `ProdigyGoal`, `Prodigy`, `Karma` y `ProdigyPage`;
  - `prodigyProgress`;
  - `PRODIGY_POWER: Record<ProdigyCode, PowerKey>`, que relaciona cada código con su `PowerKey` de `ui/prodigy/powers.ts`.
- Crear `mobile/src/services/prodigyApi.ts` y `mobile/src/controllers/useProdigies.ts`.
- Agregar `'PRODIGY'` a `Showcase['kind']`.
- `showcaseOptions(p, legends = [], prodigies = [])` agrega las cartas ganadas.
- Prueba: `mobile/tests/prodigies.test.ts`, agregada al script.
- [ ] **TDD; `npx tsc --noEmit` y `npm test` en verde. Commit:** `Add prodigy models and API client`.

### Tarea 7: Componentes definitivos

- **`ProdigyCard`** (`ui/prodigy/`): recibe las props `power: PowerKey`, `karma: 'HEROE' | 'VILLANO'`, `media`, `position`, `name`, `stats: string[]`, `width?`, `still?` y `onRevealed?`. Usa los datos reales en vez de los de muestra.
- **Animación:**
  - con `still` o con «reducir movimiento», queda una carta quieta sin reloj ni sensor;
  - el sensor de inclinación solo se activa en la carta animada.
- **Pantalla de prueba:** se quitan `ProdigyDemoScreen`, su ruta y el botón «Probar Prodigios» de `LegendsScreen`, junto con sus pruebas. Las pruebas de compilación de sombreadores pasan a `__tests__/ProdigyShaders.test.tsx`.
- **Documento:** se actualiza `docs/prototipos-prodigios.md`, que pasa a describir los componentes definitivos.
- Prueba: `__tests__/ProdigyCard.test.tsx` con:
  - `still under reduced motion`: no se llama al reloj ni al sensor;
  - las 14 combinaciones de poder y karma se dibujan.
- [ ] **TDD, todo en verde. Commit:** `Turn prodigy prototypes into production components`.

### Tarea 8: Pantalla «Prodigios», vitrina y revelación

- **Pantalla** `ui/screens/ProdigiesScreen.tsx`, con la ruta `{ name: 'prodigies', userId }` y el botón «Prodigios» en la ficha del jugador. Muestra:
  - el karma arriba («Héroe 14 · Villano 9») con una línea que explica cómo se calcula;
  - las 7 cartas;
  - «n de 15» y la media pedida en cada carta;
  - al tocar una carta, sus 15 desafíos: título, «en vivo», actual / meta y ✓ en los cumplidos.
- **Animación:** solo la carta abierta se anima.
- **Cartas ganadas:** muestran «Ganada el …» y el botón «Ver revelación».
- **Vitrina `PRODIGY`:** se dibuja con `ProdigyCard` en el color del karma actual. Animada en la carta grande del jugador y quieta en las vistas previas y en `MiniCard`.
- Prueba: `__tests__/Prodigies.test.tsx`:
  - las 7 con «0 de 15»;
  - al tocar una aparecen sus 15 desafíos;
  - una ganada muestra «Ganada»;
  - las vistas previas no usan el reloj.
- [ ] **TDD, todo en verde. Commit:** `Add prodigies screen and prodigy showcase`.

### Tarea 9: Cierre

- [ ] **Escribir** `docs/sprint-44.md` y `docs/sprint-45.md`.
- [ ] **Correr las suites:** SQLite y PostgreSQL (`dev_tools/local_pg.py`, en segundo plano), y en la app `tsc` y `npm test`.
- [ ] **Revisión final** de toda la rama, con un solo agente para los arreglos y una revisión acotada de esos arreglos.
- [ ] **Prueba en el iPhone (dueño).**
- [ ] **Commit:** `Document Sprints 44 and 45`.
