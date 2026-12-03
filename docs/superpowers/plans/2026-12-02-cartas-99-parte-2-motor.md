# Cartas 99 · Parte 2: el motor de la familia — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La familia de 20 cartas 99 se abre cuando la media real del jugador llega a 90, cuenta los objetivos desde ese día, entrega cada carta (solo de su posición) al cumplir sus 10 objetivos y deja la entrega en la auditoría. La app muestra la lista y el avance; el diseño de las cartas es la Parte 3.

**Architecture:** Reutiliza el motor de las láminas de leyenda y de los Prodigio:
- `LegendRecord` gana asistencias, atajadas, penales atajados y semifinal;
- un contexto `Elite99Context` suma lo que las leyendas no tienen: ligas ganadas, goleador de copa, victorias contra el líder y Jugador del Mes desde la apertura;
- 20 cartas declaradas como `Legend` con `positions`, en archivos por posición;
- un servicio gemelo de `prodigy_service` que entrega con `special_card_service.award(..., note=...)`, que escribe `SPECIAL_CARD_AWARDED`;
- la apertura se guarda una sola vez en `user_account.elite99_unlocked_at`.

**Tech Stack:** FastAPI, SQLAlchemy 2, Alembic, pytest · Expo 58, React Native, TypeScript estricto, jest.

**Spec:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md`. Usa la Parte 1: `stat_claim_service.confirmed_stats(ctx, user_id) -> dict[int, MatchStats]`.

## Global Constraints

- Máximo 150 líneas por archivo de código; capas `domain/ persistence/ services/ api/` y `src/domain/ services/ controllers/ ui/`. Cero `any`, `import type` para tipos.
- Español en lo que ve el usuario y en la documentación; inglés en identificadores y commits. Los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- La familia se abre con **media 90** (`ELITE99_MIN_MEDIA = 90`). La fecha se guarda la primera vez que se detecta y nunca se recalcula. Si la media baja, la familia sigue abierta y nada se pierde.
- Solo cuentan los partidos con `played_at >= elite99_unlocked_at`.
- Cada carta es de una posición (`attribute_rules.kind`: GK, DEF, MID, FWD). Las de otra posición se ven pero no se entregan.
- Todo total, racha o ventana exige rivales distintos. Ya lo hacen `count_where`, `sum_where`, `streak_where`, `window_days` y `attendance`; no se escribe otra regla.
- Asistencias, atajadas y penales atajados cuentan solo si el rival los confirmó (`confirmed_stats`).
- Ganar una carta deja `SPECIAL_CARD_AWARDED` con `{"code": …, "family": "C99"}`. La apertura deja `ELITE99_UNLOCKED` con `{"media": …}`.
- Nunca nombres de jugadores reales: las cartas se llaman por su silueta.

## Review Focus

1. **Partido jugado antes de la apertura y confirmado después:** no cuenta. El corte es la fecha del partido (`played_at`), no la de confirmación. Lo prueba la Tarea 6.
2. **La media baja de 90 (o de 85) después de abrir:** la familia sigue abierta, la fecha no cambia y el avance se sigue calculando, aunque `card_queries` ya no arme el contexto de leyendas por la media. Lo prueba la Tarea 6.
3. **Un delantero que cumple los 10 objetivos de una carta de arquero:** no se le entrega y la vista dice `eligible: false`. Lo prueba la Tarea 6.
4. **Dos lecturas simultáneas de la ficha al llegar a 90:** queda una sola fecha y un solo evento `ELITE99_UNLOCKED`. Lo prueba la Tarea 5.
5. **Atajadas o asistencias pendientes, rechazadas o vencidas:** no suman a ningún objetivo. Lo prueba la Tarea 6.

---

## Recetas de los objetivos

Cada frase del diseño se mide así. `rs` son los partidos desde la apertura (`ctx.records`), y los objetivos sobre registros se arman con `objective(título, lambda rs: …)`. Las ayudas vienen de `legend_rules`, `legend_counts` y `prodigy_helpers` (`won`, `not_lost`, `scored`, `goal_sum`, `kind`, `cups_won`). Las de este plan van en `elite99_helpers.py` (Tarea 2).

| Frase del diseño | Medida |
|---|---|
| N atajadas | `sum_where(rs, lambda r: r.saves, N)` |
| N penales atajados | `sum_where(rs, lambda r: r.penalties_saved, N)` |
| N penales atajados en finales o semifinales | `sum_where(rs, lambda r: r.penalties_saved if r.cup_final or r.cup_semi else 0, N)` |
| N partidos sin recibir gol | `count_where(rs, clean, N)`, con `clean = conceded == 0` |
| N seguidos sin recibir gol | `streak_where(rs, clean, N)` |
| Una final ganada sin recibir gol | `any_of(rs, lambda r: won_final(r) and clean(r))` |
| Una final ganada atajando 8 o más | `any_of(rs, lambda r: won_final(r) and r.saves >= 8)` |
| 10 atajadas en un partido ganado | `any_of(rs, lambda r: won(r) and r.saves >= 10)` |
| N ligas ganadas | `leagues(título, N)`: ctx, `len(league_titles)` |
| N copas ganadas | `cups_won(rs, N)` |
| Goleador de una copa | `cup_scorer(título, 1)`: ctx, `len(cup_top_scorer)` |
| Jugador del Mes N vez/veces | `month_titles(título, N)`: ctx, `month_titles` |
| N victorias contra el primero de la tabla | `leader_wins(título, N)`: ctx, `count_where` de victorias con `contract_id in vs_leader` |
| N seguidos jugados con su equipo | `Objective(título, False, lambda c: attendance(c, N))` |
| Valoración de X o más en N partidos | `count_where(rs, rating_at_least(X), N)` |
| N victorias / N partidos jugados / N partidos sin perder (en total) | `count_where(rs, won \| (lambda r: True) \| not_lost, N)` |
| N seguidos sin perder | `streak_where(rs, not_lost, N)` |
| N asistencias | `sum_where(rs, lambda r: r.assists, N)` |
| Asistencia en N seguidos | `streak_where(rs, lambda r: r.assists > 0, N)` |
| Asistencia en N finales | `count_where(rs, lambda r: r.cup_final and r.assists > 0, N)` |
| 3 asistencias en un partido, 3 veces | `count_where(rs, lambda r: r.assists >= 3, 3)` |
| Gol y asistencia en el mismo partido N veces | `count_where(rs, lambda r: r.goals > 0 and r.assists > 0, N)` |
| N goles | `sum_where(rs, lambda r: r.goals, N)` |
| N goles de cabeza / tiro libre / penales convertidos | `sum_where(rs, kind("CABEZA" \| "TIRO_LIBRE" \| "PENAL"), N)` |
| N goles olímpicos o de chilena | `sum_where(rs, lambda r: r.kinds.get("OLIMPICO", 0) + r.kinds.get("CHILENA", 0), N)` |
| N goles de visitante | `sum_where(rs, lambda r: r.goals if r.away else 0, N)` |
| Gol en N finales | `count_where(rs, lambda r: r.cup_final and r.goals > 0, N)` |
| Gol en una final | `any_of(rs, lambda r: r.cup_final and r.goals > 0)` |
| Gol de cabeza en una final ganada | `any_of(rs, lambda r: won_final(r) and r.kinds.get("CABEZA", 0) > 0)` |
| Un gol de tiro libre en una final | `any_of(rs, lambda r: r.cup_final and r.kinds.get("TIRO_LIBRE", 0) > 0)` |
| Un gol olímpico o de tiro libre en una final | `any_of(rs, lambda r: r.cup_final and (r.kinds.get("OLIMPICO", 0) + r.kinds.get("TIRO_LIBRE", 0)) > 0)` |
| Hat-trick en una final | `any_of(rs, lambda r: r.cup_final and r.goals >= 3)` |
| 2 goles en una final ganada | `any_of(rs, lambda r: won_final(r) and r.goals >= 2)` |
| 3 goles en un partido de copa | `any_of(rs, lambda r: r.cup_id is not None and r.goals >= 3)` |
| N hat-tricks | `count_where(rs, lambda r: r.goals >= 3, N)` |
| 4 goles en un partido, 2 veces | `count_where(rs, lambda r: r.goals >= 4, 2)` |
| 5 goles en un partido | `best_of(rs, lambda r: r.goals, 5)` |
| Gol en N seguidos | `streak_where(rs, scored, N)` |
| 2 goles o más en 5 seguidos | `streak_where(rs, lambda r: r.goals >= 2, 5)` |
| N goles en D días | `window_days(rs, D, goal_sum, N, counts=scored)` |
| Gol a N rivales distintos | `distinct(rs, scored, lambda r: r.opponent_id, N)` |

Los títulos de los objetivos son las frases del diseño, tal cual y con punto final (por ejemplo «150 atajadas.»).

---

### Task 1: Datos nuevos en el registro del partido

**Files:**
- Modify: `backend/app/domain/legend_record.py` (`LegendRecord`, al final, con valor por defecto: `assists: int = 0`, `saves: int = 0`, `penalties_saved: int = 0`, `cup_semi: bool = False`)
- Modify: `backend/app/services/legend_lookups.py` (`CupInfo` gana `semi: bool`, `round == cup.rounds - 1` con `cup.rounds >= 2`)
- Modify: `backend/app/services/legend_history.py` (`cup_semi=cup.semi if cup else False`)
- Test: `backend/tests/services/test_legend_history.py`

**Interfaces:**
- Produces: los cuatro campos nuevos de `LegendRecord`. La Tarea 6 llena `assists`, `saves` y `penalties_saved` con `dataclasses.replace`; `legend_history` sigue dejándolos en 0.

- [ ] **Step 1: Write the failing test** `test_cup_semifinal_is_marked`: una copa de 3 rondas, y el jugador juega la ronda 2. Su registro tiene `cup_semi is True` y `cup_final is False`; en la ronda 3, al revés.
- [ ] **Step 2:** Run `python -m pytest tests/services/test_legend_history.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run `python -m pytest tests/domain tests/services -q -k "legend or prodigy"`. Expected: PASS, with the legend and prodigy tests untouched.
- [ ] **Step 5: Commit** — `Add assists, saves and cup semifinal to the legend record`.

### Task 2: Contexto y ayudas de la familia 99

**Files:**
- Create: `backend/app/domain/elite99_rules.py`
- Create: `backend/app/domain/elite99_helpers.py`
- Test: `backend/tests/domain/test_elite99_rules.py`, `backend/tests/domain/elite99_testing.py` (ayuda de pruebas: `ectx(records, **kw) -> Elite99Context` y `emeasure`, como `prodigy_helpers.py`)

**Interfaces:**
- Produces:
  - `ELITE99_MIN_MEDIA = 90`.
  - `@dataclass(frozen=True) class Elite99Context(LegendContext)`, con:
    - `unlocked_at: datetime | None = None`;
    - `month_titles: int = 0`;
    - `league_titles: frozenset[int] = frozenset()` (ids de liga);
    - `cup_top_scorer: frozenset[int] = frozenset()` (ids de copa);
    - `vs_leader: frozenset[int] = frozenset()` (contratos en que el rival era el primero de la tabla).
  - `since(records: list[LegendRecord], unlocked_at: datetime) -> list[LegendRecord]`: los de `played_at >= unlocked_at`, en el mismo orden.
  - `months_after(month_awards: set[str], unlocked_at: datetime) -> int`: meses «AAAA-MM» estrictamente posteriores al mes de la apertura.
  - En `elite99_helpers.py`:
    - `clean(r) -> bool`;
    - `leagues`, `cup_scorer`, `month_titles` y `leader_wins`, todas con firma `(title: str, target: int) -> Objective`. Con un contexto que no es `Elite99Context` no avanzan, como `prodigy_helpers.cards`.

- [ ] **Step 1: Write the failing tests:**
  - `test_since_cuts_by_played_at` (el partido del mismo instante cuenta; uno un segundo antes, no);
  - `test_months_after_excludes_unlock_month` (apertura el 15/03; «2026-03» no cuenta y «2026-04» sí);
  - `test_leagues_counts_context` (2 ligas: 1 de 2, y 2 de 2 alcanzado);
  - `test_leader_wins_needs_win` (contrato en `vs_leader` con empate: no cuenta);
  - `test_extra_objectives_zero_on_plain_legend_context`.
- [ ] **Step 2:** Run `python -m pytest tests/domain/test_elite99_rules.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5: Commit** — `Add the 99 family context and helpers`.

### Task 3: Las 7 cartas de arqueros y defensas

**Files:**
- Create: `backend/app/domain/elite99_keepers.py` (`GIGANTE`, `PULPO`, `ANGEL`, `positions=frozenset({"GK"})`)
- Create: `backend/app/domain/elite99_defenders.py` (`GLADIADOR`, `COLOSO`, `LEON`, `CANON`, `positions=frozenset({"DEF"})`)
- Test: `backend/tests/domain/test_elite99_keepers_defenders.py` y archivos de casos (`elite99_keepers_cases.py`, `elite99_defenders_cases.py`) si la prueba pasa de 150 líneas

**Interfaces:**
- Consumes: Task 2 (`Elite99Context`, helpers) y la tabla de recetas.
- Produces: `Legend(code, title, objectives, positions)`.
  - Códigos: `C99_GIGANTE`, `C99_PULPO`, `C99_ANGEL`, `C99_GLADIADOR`, `C99_COLOSO`, `C99_LEON`, `C99_CANON`.
  - Títulos: «El Gigante», «El Pulpo», «El Ángel», «El Gladiador», «El Coloso», «El León», «El Cañón».
  - Los 10 objetivos van en el orden del diseño.

- [ ] **Step 1: Write the failing tests** con el patrón `Case = (n, ctx_que_lo_cumple, ctx_que_queda_justo_corto)` de `test_prodigy_voltaje_escarcha_brasa.py`. Son 70 casos: el primero alcanza y el segundo no, porque le falta exactamente un elemento (una atajada, un rival distinto, un partido de la racha).
- [ ] **Step 2:** Run `python -m pytest tests/domain/test_elite99_keepers_defenders.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement** las 7 cartas con la tabla de recetas.
- [ ] **Step 4:** Run it again. Expected: PASS (70 + 70).
- [ ] **Step 5: Commit** — `Add the 99 keeper and defender cards`.

### Task 4: Las 13 cartas de medios y delanteros

**Files:**
- Create: `backend/app/domain/elite99_mids.py` (`AJEDRECISTA`, `ARQUITECTO`, `COLIBRI`, `FRANCOTIRADOR`, `METRONOMO`, `positions=frozenset({"MID"})`)
- Create: `backend/app/domain/elite99_forwards.py` (`CABRA`, `ALIEN`, `ANDROIDE`, `TORTUGA`, `positions=frozenset({"FWD"})`)
- Create: `backend/app/domain/elite99_strikers.py` (`MAGO`, `FARAON`, `RINOCERONTE`, `LOBO`, `positions=frozenset({"FWD"})`)
- Create: `backend/app/domain/elite99.py`, el registro:
  - `ALL` con las 20 en el orden del diseño;
  - `CODES`;
  - `POSITION: dict[str, str]` (código → GK, DEF, MID o FWD);
  - `progress(ctx) -> list[tuple[Legend, list[Progress]]]`.
- Test: `backend/tests/domain/test_elite99_mids.py`, `backend/tests/domain/test_elite99_forwards.py`, `backend/tests/domain/test_elite99_registry.py`

**Interfaces:**
- Produces:
  - Códigos: `C99_AJEDRECISTA`, `C99_ARQUITECTO`, `C99_COLIBRI`, `C99_FRANCOTIRADOR`, `C99_METRONOMO`, `C99_CABRA`, `C99_ALIEN`, `C99_ANDROIDE`, `C99_TORTUGA`, `C99_MAGO`, `C99_FARAON`, `C99_RINOCERONTE`, `C99_LOBO`.
  - Títulos: «El Ajedrecista», «El Arquitecto», «El Colibrí», «El Francotirador», «El Metrónomo», «La Cabra», «El Alien», «El Androide», «La Tortuga Guerrera», «El Mago», «El Faraón», «El Rinoceronte», «El Lobo».

- [ ] **Step 1: Write the failing tests.** Los casos de las 13 cartas, con el mismo patrón que en la Tarea 3, y además en el registro:
  - `test_twenty_cards_ten_goals_each`;
  - `test_codes_fit_special_card` (cada código mide 20 caracteres o menos);
  - `test_position_counts` (GK 3, DEF 4, MID 5, FWD 8);
  - `test_no_real_names` (ningún título ni objetivo contiene «Ronaldo», «Messi», «Haaland», «Mbappé», «Neymar», «Courtois», «Neuer», «Casillas», «Ramos», «Van Dijk», «Puyol», «Carlos», «Modrić», «Pirlo», «Kanté», «Bruyne», «Xavi», «Salah», «Nazário» ni «Lewandowski»).
- [ ] **Step 2:** Run `python -m pytest tests/domain -k elite99 -v`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5: Commit** — `Add the 99 midfielder and forward cards`.

### Task 5: La apertura con media 90

**Files:**
- Modify: `backend/app/persistence/models_identity.py` (`UserAccount.elite99_unlocked_at: Mapped[datetime | None] = mapped_column(UtcDateTime, nullable=True)`)
- Create: `backend/migrations/versions/0024_elite99_unlock.py` (`revision = '0024'`, `down_revision = '0023'`), escrita a mano como la 0023
- Create: `backend/app/services/elite99_unlock.py`
- Test: `backend/tests/services/test_elite99_unlock.py`; `tests/test_migrations.py` debe seguir pasando

**Interfaces:**
- Produces: `unlock(ctx, user_id: int, card_media: int) -> datetime | None`, que devuelve la fecha guardada o `None` si nunca llegó.
  - Con `card_media >= ELITE99_MIN_MEDIA` y sin fecha guardada, hace `UPDATE user_account SET elite99_unlocked_at = now WHERE id = :id AND elite99_unlocked_at IS NULL`.
  - Si cambió una fila, registra `record_event(action="ELITE99_UNLOCKED", entity="user_account", entity_id=str(user_id), actor_type="SYSTEM_RULE", initiated_by=user_id, after={"media": card_media})`.
  - Después relee la fecha.

- [ ] **Step 1: Write the failing tests:**
  - `test_unlocks_once_at_90` (89: `None`; 90: la fecha del reloj);
  - `test_date_never_moves` (abre, avanza el reloj y llama otra vez con 95: la misma fecha);
  - `test_stays_open_when_media_drops` (abre y llama con 70: la misma fecha);
  - `test_single_audit_event` (dos llamadas con 92 dejan un solo `ELITE99_UNLOCKED`, cubre el punto 4 del Review Focus).
- [ ] **Step 2:** Run `python -m pytest tests/services/test_elite99_unlock.py tests/test_migrations.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `rival_phone.db`, the controller runs `ALTER TABLE user_account ADD COLUMN elite99_unlocked_at DATETIME`, not the implementer.
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5: Commit** — `Store when a player first reaches media 90`.

### Task 6: Historial, entrega y enganche en la ficha

**Files:**
- Create: `backend/app/services/elite99_history.py` (contexto desde la apertura)
- Create: `backend/app/services/elite99_lookups.py` (consultas: ligas ganadas, goleador de copa, líder de la tabla)
- Create: `backend/app/services/elite99_service.py`
- Modify: `backend/app/services/card_queries.py` (después de calcular la media: `unlocked = elite99_unlock.unlock(...)`; si hay fecha, se arma `base` aunque la media sea menor de 85 y se llama a `elite99_service.refresh`)
- Test: `backend/tests/services/test_elite99_history.py`, `backend/tests/services/test_elite99_service.py`

**Interfaces:**
- Consumes: Tasks 1-5; `stat_claim_service.confirmed_stats`; `legend_history.context`; `special_card_service.award`; `legends.allows`.
- Produces:
  - `elite99_history.context(ctx, user_id: int, unlocked_at: datetime, base: LegendContext | None = None) -> Elite99Context`:
    - registros `since(...)` con `replace(r, assists=…, saves=…, penalties_saved=…)` desde `confirmed_stats`;
    - `month_titles = months_after(base.month_awards, unlocked_at)`;
    - `league_titles`: ligas con `champion_team_id == r.team_id` y `closed_at` no nulo, de las que el jugador jugó un partido de calendario (`LeagueFixture`) desde la apertura;
    - `cup_top_scorer`: copas con campeón en las que jugó desde la apertura y en las que es el único máximo goleador con al menos 1 gol, sumando `MatchAppearance.goals` de todos sus cruces confirmados;
    - `vs_leader`: contratos de calendario de liga en que el rival era el primero de `standings_rules.standings` con los partidos de esa liga confirmados y jugados antes. Sin partidos previos no hay líder.
  - `elite99_service`:
    - `@dataclass Card99GoalView(title, current, target, done)`;
    - `Card99View(code, title, position, eligible, earned_at, goals)`;
    - `Cards99Page(unlocked_at: datetime | None, cards: list[Card99View])`;
    - `refresh(ctx, user_id: int, position: str | None, unlocked_at: datetime | None, base: LegendContext | None = None) -> Cards99Page`. Sin apertura devuelve todas en 0, sin entregar. Con apertura entrega las cartas `eligible` con los 10 objetivos alcanzados, usando `special_card_service.award(ctx, user_id, reached, note=lambda: {"family": "C99"})`.

- [ ] **Step 1: Write the failing tests** (con `manager_helpers.confirmed_match` y la Parte 1 para las anotaciones):
  - `test_match_before_unlock_never_counts`: kickoff antes y confirmación después; no cuenta (punto 1 del Review Focus);
  - `test_only_confirmed_stats_count`: pendiente, rechazada y vencida no suman, confirmada sí (punto 5);
  - `test_league_title_needs_a_match_after_unlock`;
  - `test_cup_top_scorer_sole_and_finished` (empate: no; copa sin campeón: no);
  - `test_vs_leader_uses_table_before_kickoff`;
  - `test_awards_only_own_position`: delantero con los 10 de El Gigante cumplidos; `eligible` es false y no hay `SpecialCard` (punto 3);
  - `test_award_writes_audit_with_family`: `SPECIAL_CARD_AWARDED` con `"family": "C99"`;
  - `test_card_face_keeps_counting_after_media_drops` (punto 2): se abre con 90 y, con la media en 80, la ficha sigue entregando.
- [ ] **Step 2:** Run `python -m pytest tests/services/test_elite99_history.py tests/services/test_elite99_service.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** Consultas en `elite99_lookups.py`, armado en `elite99_history.py`, entrega en `elite99_service.py`. Cada archivo queda en 150 líneas o menos.
- [ ] **Step 4:** Run the whole suite with `python -m pytest -q`. Expected: everything passes.
- [ ] **Step 5: Commit** — `Award 99 cards from the unlock date by position`.

### Task 7: Ruta y vitrina

**Files:**
- Create: `backend/app/api/routes_cards99.py` (registrada junto a `routes_prodigies`)
- Modify: `backend/app/services/showcase_service.py` (`KINDS` suma `"C99"`; `_owns` busca un `SpecialCard` con ese código y código en `elite99.CODES`)
- Test: `backend/tests/api/test_cards99_api.py`, `backend/tests/services/test_showcase_service.py` (o el archivo de vitrina que exista)

**Interfaces:**
- Produces:
  - `GET /api/v1/users/{user_id}/cartas99` → `{unlocked_at: str | null, min_media: 90, cards: [{code, title, position: "GK"|"DEF"|"MID"|"FWD", eligible, earned_at, goals: [{title, current, target, done}]}]}`.
  - La ruta calcula la media con `attribute_service.sheet` y llama a `unlock` y después a `refresh`.
  - Si el jugador no existe, `404 PLAYER_NOT_FOUND`.
  - Vitrina: `choose(kind="C99", ref=código)`, solo con la carta ganada.

- [ ] **Step 1: Write the failing tests:**
  - la ruta devuelve 20 cartas;
  - con media 89, `unlocked_at` es null;
  - un jugador inexistente da 404;
  - la vitrina acepta `C99` con la carta ganada y la rechaza sin ella.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run `python -m pytest -q`. Expected: everything passes.
- [ ] **Step 5: Commit** — `Expose the 99 cards and allow them in the showcase`.

### Task 8: Pantalla «Cartas 99» en la app

**Files:**
- Create: `mobile/src/domain/cards99Models.ts` (tipos de la respuesta y `POSITION_LABEL = { GK: 'Arqueros', DEF: 'Defensas', MID: 'Medios', FWD: 'Delanteros' }`, `groupByPosition`)
- Create: `mobile/src/services/cards99Api.ts`, `mobile/src/controllers/useCards99.ts`
- Create: `mobile/src/ui/screens/Cards99Screen.tsx`, `mobile/src/ui/components/Card99Goals.tsx`, `mobile/src/app/Cards99Route.tsx`
- Modify: `mobile/src/controllers/useNavigator.ts` (`{ name: 'cards99'; userId: number }`), `mobile/src/app/ManagerFlow.tsx` y `mobile/src/ui/screens/PlayerCardScreen.tsx` (botón «Cartas 99» junto a «Prodigios»), y donde se resuelven las rutas como `ProdigiesRoute`
- Test: `mobile/tests/cards99.test.ts` (node, `groupByPosition`), `mobile/__tests__/Cards99Screen.test.tsx`

**Interfaces:**
- Consumes: la ruta de la Tarea 7.
- Produces: `Cards99Screen({ controller, media, own, onBack })`:
  - **Sin apertura:** muestra «Se abren cuando tu media llega a 90. Tu media: {media}.». Si no es el propio jugador: «Se abren cuando llega a media 90.».
  - **Con apertura:** muestra «Abiertas desde el {fecha}. Los objetivos cuentan desde ese día.».
  - **Lista:** cuatro grupos, con «{n} de 10» por carta. Si está ganada, «Ganada el {fecha}»; si no es de su posición, «No es de tu posición».
  - **Al tocar una carta:** se ven sus 10 objetivos con «{current}/{target}» y una marca si están hechos.
  - Sin siluetas todavía (Parte 3).

- [ ] **Step 1: Write the failing tests:**
  - `groupByPosition` arma 3, 4, 5 y 8;
  - sin apertura se ve el texto con la media;
  - con apertura, «No es de tu posición» aparece en las de otra posición;
  - al tocar «La Cabra» se ven sus 10 objetivos.
- [ ] **Step 2:** Run `cd mobile && npm test -- Cards99`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** Run `npx tsc --noEmit && npm test`. Expected: everything passes.
- [ ] **Step 5: Commit** — `Show the 99 cards and their goals in the app`.

### Task 9: Cierre

- [ ] Agregar la columna `elite99_unlocked_at` a `rival_phone.db` y reiniciar el backend del teléfono.
- [ ] Probar en el iPhone:
  - «Cartas 99» desde la ficha;
  - el texto de cerrado con la media real;
  - abrirla subiendo la media de prueba (o fijando la fecha a mano en la base del teléfono);
  - ver los 20 grupos y los objetivos.
- [ ] Correr el backend en SQLite y en PostgreSQL, y la app (`npx tsc --noEmit`, `npm test`), y conservar las salidas.
- [ ] Escribir `docs/sprint-47.md`. Avisar al dueño de las decisiones de redacción:
  - el mes de la apertura no cuenta para Jugador del Mes;
  - goleador de copa quiere decir único máximo goleador;
  - para «primero de la tabla» vale la tabla de antes del partido.
- [ ] Commit `Document Sprint 47`.
