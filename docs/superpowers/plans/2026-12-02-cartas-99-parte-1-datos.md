# Cartas 99 · Parte 1: asistencias, atajadas y penales atajados — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La planilla del partido registra quién asistió, quién atajó en el arco, cuántas atajadas hizo y cuántos penales atajó. Nada de eso cuenta hasta que el rival lo confirma.

**Architecture:** Funciona como los goles con tipo (`GoalClaim`, Sprint 23):
- una tabla nueva `stat_claim` con estado PENDING, CONFIRMED o REJECTED y la ventana de 72 horas;
- una marca `goalkeeper` en `MatchAppearance`;
- la validación pura en `domain/match_stats.py`;
- un servicio gemelo de `goal_claim_service`;
- en la app, campos nuevos en la planilla y un panel para que el rival confirme.

La Parte 2 consume `confirmed_stats`.

**Tech Stack:** FastAPI, SQLAlchemy 2, Alembic, pytest · Expo 58, React Native, TypeScript estricto, jest.

**Spec:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md` (sección «Lo que queda para quien lo construya», datos nuevos).

## Global Constraints

- Máximo 150 líneas por archivo de código; capas `domain/ persistence/ services/ api/` y `src/domain/ services/ controllers/ ui/`. Nunca HTTP ni SQL en una vista.
- TypeScript estricto: cero `any`, `import type` para tipos.
- Español en mensajes al usuario y documentación; inglés en identificadores y commits. Los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Auditoría con hash encadenado (`record_event`) en cada registro y en cada decisión.
- El arquero se marca por partido en la planilla, uno por equipo como máximo. Solo a ese jugador se le anotan atajadas y penales atajados.
- Mientras el rival no confirme, no cuenta. Si no responde en 72 horas (`CLAIM_WINDOW`), no cuenta.
- Corregir la planilla reemplaza las anotaciones de ese equipo y las deja otra vez pendientes, como los tipos de gol.

## Review Focus

1. **Planilla vieja** (sin los campos nuevos, de una app sin actualizar): se registra igual que hoy, sin anotaciones y sin error.
2. **Dos arqueros marcados** en el mismo equipo: se rechaza con `TWO_GOALKEEPERS`.
3. **Atajadas para quien no es el arquero** del partido: se rechaza con `SAVES_NOT_GOALKEEPER`.
4. **Asistencias de más:** la suma supera los goles del equipo, o un jugador asiste más goles de los que hicieron sus compañeros. Se rechaza con `ASSISTS_EXCEED_GOALS`.
5. **Corregir la planilla después de que el rival confirmó:** las anotaciones vuelven a PENDING y `confirmed_stats` deja de contarlas hasta la nueva confirmación.

---

### Task 1: Reglas de las anotaciones (dominio)

**Files:**
- Create: `backend/app/domain/match_stats.py`
- Test: `backend/tests/domain/test_match_stats.py`

**Interfaces:**
- Produces:
  - `STATS = ("ASSIST", "SAVE", "PENALTY_SAVED")`, `MAX_SAVES = 60`, `MAX_PENALTIES_SAVED = 10`.
  - `@dataclass(frozen=True) class PlayerStats: assists: int = 0; saves: int = 0; penalties_saved: int = 0; goalkeeper: bool = False`.
  - `validate_stats(goals: dict[int, int], team_score: int, stats: dict[int, PlayerStats]) -> None`: lanza `DomainError` con los códigos de abajo.
  - `claims_of(stats: dict[int, PlayerStats]) -> list[tuple[int, str, int]]`: filas `(user_id, stat, amount)` con amount > 0, en orden por user_id y luego en el orden de `STATS`.

- [ ] **Step 1: Write the failing tests**

```python
def test_valid_sheet_passes():
    validate_stats({1: 2, 2: 0, 3: 0}, 2, {2: PlayerStats(assists=2), 3: PlayerStats(saves=7, penalties_saved=1, goalkeeper=True)})

def test_two_goalkeepers_refused():  # code TWO_GOALKEEPERS
def test_saves_only_for_goalkeeper():  # PlayerStats(saves=3) sin goalkeeper -> SAVES_NOT_GOALKEEPER; igual con penalties_saved
def test_assists_cannot_exceed_team_goals():  # suma 3 con marcador 2 -> ASSISTS_EXCEED_GOALS
def test_player_cannot_assist_own_goals():  # {1: 2}, marcador 2, {1: PlayerStats(assists=1)} -> ASSISTS_EXCEED_GOALS
def test_limits():  # saves=61 -> SAVES_OUT_OF_RANGE; penalties_saved=11 -> SAVES_OUT_OF_RANGE; negativos igual
def test_stats_for_player_not_in_sheet_refused():  # user no está en goals -> STATS_PLAYER_NOT_IN_LINEUP

def test_claims_of_rows():
    assert claims_of({3: PlayerStats(saves=7, penalties_saved=1, goalkeeper=True), 2: PlayerStats(assists=2)}) == [
        (2, "ASSIST", 2), (3, "SAVE", 7), (3, "PENALTY_SAVED", 1)]
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `cd backend && python -m pytest tests/domain/test_match_stats.py -v`
Expected: FAIL (`ModuleNotFoundError`).

- [ ] **Step 3: Implement `match_stats.py`** with the signatures above. Messages in Spanish (for example: «Solo el arquero del partido puede tener atajadas.»).

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `python -m pytest tests/domain/test_match_stats.py -v`
Expected: PASS.

- [ ] **Step 5: Commit** — `Add match stat rules for assists, saves and penalties saved`.

### Task 2: Tabla `stat_claim` y arquero en la planilla

**Files:**
- Modify: `backend/app/persistence/models_cards.py` (add `StatClaim` after `GoalClaim`). If it goes past 150 lines, create `backend/app/persistence/models_stats.py` instead and register it wherever `models_cards` is imported for metadata.
- Modify: `backend/app/persistence/models_manager.py` (`MatchAppearance.goalkeeper: Mapped[bool] = mapped_column(default=False, server_default=sa.false())`)
- Create: `backend/migrations/versions/0023_match_stats.py` (autogenerated with `python -m alembic revision --autogenerate -m "match stats"`, then reviewed: `down_revision = '0022'`)
- Test: `backend/tests/persistence/test_migrations.py` (or the existing test that checks for drift between models and migrations)

**Interfaces:**
- Produces: `StatClaim(id, contract_id, team_id, user_id, stat: str(15), amount: int, status: str(12), claimed_by, claimed_at, decided_by?, decided_at?)`, with indexes on `contract_id`, `user_id` and `status`, the same as `GoalClaim`.

- [ ] **Step 1:** Add the models and generate the migration.
- [ ] **Step 2:** Run `python -m pytest tests/persistence -v`. Expected: PASS, with no drift between models and migrations.
- [ ] **Step 3:** In the phone database (`rival_phone.db`, which has no migrations), `Base.metadata.create_all(e, tables=[StatClaim.__table__])` and `ALTER TABLE match_appearance ADD COLUMN goalkeeper BOOLEAN NOT NULL DEFAULT 0` (as in `docs/sprint-35.md`). Then restart the phone backend.
- [ ] **Step 4: Commit** — `Add stat claims table and goalkeeper flag`.

### Task 3: La planilla guarda las anotaciones

**Files:**
- Modify: `backend/app/services/lineup_service.py` (`record`)
- Modify: `backend/app/api/schemas_manager.py` (`LineupEntry`)
- Modify: `backend/app/api/routes_manager.py:93-96`
- Test: `backend/tests/services/test_match_stats_lineup.py`

**Interfaces:**
- Consumes: `PlayerStats`, `validate_stats`, `claims_of` (Task 1); `StatClaim` (Task 2).
- Produces: `lineup_service.record(ctx, actor, contract_id, entries, kinds=None, stats: dict[int, PlayerStats] | None = None) -> None`. `LineupEntry` gains `assists: int = Field(0, ge=0, le=999)`, `saves: int = Field(0, ge=0, le=60)`, `penalties_saved: int = Field(0, ge=0, le=10)` and `goalkeeper: bool = False`.

- [ ] **Step 1: Write the failing tests** (use `confirmed_match` from `tests/services/manager_helpers.py`):
  - `test_lineup_stores_goalkeeper_and_pending_stat_claims`: marcador 2-1 for the host, the scorer with 2 goals, the goalkeeper with `PlayerStats(saves=5, penalties_saved=1, goalkeeper=True)`. Expect `MatchAppearance.goalkeeper` True only for the goalkeeper, and 2 `StatClaim` rows in PENDING. The `LINEUP_RECORDED` audit event carries `"stats": {"<id>": {"saves": 5, "penalties_saved": 1, "goalkeeper": true}}`.
  - `test_old_sheet_without_stats_still_records` (Review Focus 1): `record(...)` without `stats` gives 0 `StatClaim` rows and no error.
  - `test_correcting_sheet_resets_stat_claims` (Review Focus 5): record, set the claim to CONFIRMED by hand, then record again with other values. The previous rows are gone and the new ones are PENDING.
  - `test_invalid_stats_refused_and_nothing_saved`: two goalkeepers give `TWO_GOALKEEPERS`, and the appearances and claims stay as they were.
- [ ] **Step 2:** Run `python -m pytest tests/services/test_match_stats_lineup.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Validate with `validate_stats(dict(entries), score, stats)` before deleting anything.
  - Write `goalkeeper` into each `MatchAppearance`.
  - Delete the team's `StatClaim` rows and create one per item in `claims_of(stats)`, with status `PENDING`.
  - Add `"stats"` to the audit event, leaving out players without stats.
  - The route builds `stats` from the `LineupEntry` fields, only for players that have something.
- [ ] **Step 4:** Run `python -m pytest tests/services/test_match_stats_lineup.py tests/services/test_goal_claims_and_specials.py -v`. Expected: PASS.
- [ ] **Step 5: Commit** — `Record assists, saves and penalties saved in the match sheet`.

### Task 4: El rival confirma, y las anotaciones confirmadas se consultan

**Files:**
- Create: `backend/app/services/stat_claim_service.py`
- Create: `backend/app/api/routes_stat_claims.py` (registered where `routes_goal_claims` is registered)
- Modify: `backend/app/services/pending_service.py:55` (`+ stat_claim_service.awaiting(ctx, staff)`)
- Test: `backend/tests/services/test_stat_claims.py`, `backend/tests/api/test_stat_claims_api.py`

**Interfaces:**
- Consumes: `StatClaim`, `CLAIM_WINDOW`, `staff_side`, `record_event`, `card_awards.refresh_players`.
- Produces:
  - `StatClaimView(id, team_id, user_id, display_name, stat, amount, status, claimed_at, can_decide)`.
  - `claims(ctx, actor, contract_id) -> list[StatClaimView]`.
  - `decide(ctx, actor, claim_id, accept: bool) -> StatClaim`.
  - `@dataclass(frozen=True) class MatchStats: assists: int = 0; saves: int = 0; penalties_saved: int = 0`.
  - `confirmed_stats(ctx, user_id) -> dict[int, MatchStats]`: by `contract_id`, only CONFIRMED rows (expired ones count as not confirmed).
  - `awaiting(ctx, staff_team_ids) -> list[Row]` with kind `"CONFIRM_MATCH_STATS"` and title «Confirmar asistencias y atajadas».
  - Routes: `GET /api/v1/contracts/{contract_id}/stat-claims` and `POST /api/v1/stat-claims/{claim_id}/decision` with body `{accept: bool}`.

- [ ] **Step 1: Write the failing tests**, mirroring `test_goal_claims_and_specials.py`:
  - `test_rival_confirms_and_it_counts`: `confirmed_stats` is `{}` before the decision and `{contract: MatchStats(saves=5)}` after it. The audit event is `MATCH_STAT_CONFIRMED` with `initiated_by` and `approved_by`. The `CONFIRM_MATCH_STATS` pending item shows up for the rival and goes away after the decision.
  - `test_own_team_cannot_decide`: `RIVAL_ONLY`.
  - `test_twice_refused`: `STAT_CLAIM_DECIDED`.
  - `test_expired_after_72h_does_not_count`: `STAT_CLAIM_EXPIRED`, and it is not in `confirmed_stats`.
  - `test_rejected_does_not_count`: audit event `MATCH_STAT_REJECTED`.
  - API: `GET` returns 404 for someone outside both teams, and `POST` returns `{"status": "CONFIRMED"}`.
- [ ] **Step 2:** Run `python -m pytest tests/services/test_stat_claims.py tests/api/test_stat_claims_api.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement**, copying the structure of `goal_claim_service` (same locking order: contract, then claim). On accept, call `card_awards.refresh_players(ctx, [claim.user_id])`.
- [ ] **Step 4:** Run the whole suite with `python -m pytest -q`. Expected: everything passes (today 768 passed, 14 skipped, plus the new tests).
- [ ] **Step 5: Commit** — `Let the rival confirm assists, saves and penalties saved`.

### Task 5: La planilla de la app pide los datos nuevos

**Files:**
- Modify: `mobile/src/domain/managerRules.ts` (`LineupPlayer`, `lineupFromForm`)
- Create: `mobile/src/domain/matchStats.ts` (types and form validation)
- Modify: `mobile/src/controllers/useLineup.ts`, `mobile/src/ui/screens/LineupScreen.tsx` (if it goes past 150 lines, move the stat fields to `mobile/src/ui/components/LineupStatsFields.tsx`)
- Test: `mobile/__tests__/MatchStats.test.ts` (node), `mobile/__tests__/ManagerScreens.test.tsx`

**Interfaces:**
- Produces:
  - `LineupPlayer` gains `assists: number`, `saves: number`, `penalties_saved: number` and `goalkeeper: boolean`.
  - `lineupFromForm(played, goals, teamScore, kinds, stats: Record<number, StatsForm> = {}, goalkeeper: number | null = null)`, with `interface StatsForm { assists: string; saves: string; penaltiesSaved: string }`.

- [ ] **Step 1: Write the failing tests** in `MatchStats.test.ts`:
  - errors match the backend, in Spanish: «Marca un solo arquero.» cannot happen because there is a single selector, so test «Solo el arquero puede tener atajadas.», «Hay más asistencias que goles de tus compañeros.» and «Las atajadas son un número de 0 a 60.»;
  - a valid form returns the goalkeeper with `goalkeeper: true`.
- [ ] **Step 2:** Run `cd mobile && npm test -- MatchStats`. Expected: FAIL.
- [ ] **Step 3: Implement** the validation, plus a goalkeeper selector (a single tap among those who played), an assists field per player and saves and penalties-saved fields only on the goalkeeper's row.
- [ ] **Step 4:** Run `npx tsc --noEmit && npm test`. Expected: no type errors, and all tests pass.
- [ ] **Step 5: Commit** — `Ask for assists, goalkeeper and saves in the match sheet`.

### Task 6: El rival confirma en la app

**Files:**
- Create: `mobile/src/services/statClaimApi.ts`, `mobile/src/controllers/useStatClaims.ts`, `mobile/src/ui/components/StatClaimsPanel.tsx`
- Modify: `mobile/src/domain/goalKinds.ts`, or create `mobile/src/domain/statClaims.ts` (types `StatClaim`, `STAT_LABEL = { ASSIST: 'Asistencias', SAVE: 'Atajadas', PENALTY_SAVED: 'Penales atajados' }`)
- Modify: `mobile/src/ui/screens/ContractScreen.tsx` and `mobile/src/app/ContractFlow.tsx` (show the panel under «Goles especiales»)
- Test: `mobile/__tests__/StatClaims.test.tsx`

**Interfaces:**
- Consumes: the Task 4 routes.
- Produces: `StatClaimsPanel({ controller }: { controller: StatClaimsController })`, which shows nothing if there are no claims. Each row reads «Nombre · Atajadas: 5» with the buttons «No fue así» and «Confirmar» when `can_decide` is true.

- [ ] **Step 1: Write the failing test**, a copy of `GoalClaims.test.tsx`: it renders the rows, the «Confirmar» button calls `decide(id, true)`, and there are no buttons when `can_decide` is false.
- [ ] **Step 2:** Run `npm test -- StatClaims`. Expected: FAIL.
- [ ] **Step 3: Implement** with the same structure as `GoalClaimsPanel` and `useGoalClaims`.
- [ ] **Step 4:** Run `npx tsc --noEmit && npm test`. Expected: everything passes.
- [ ] **Step 5: Verify on the iPhone.**
  - Register the sheet of a 2-1 match with a goalkeeper, saves and an assist.
  - As the rival, confirm from the panel.
  - Check that the pending item disappears.
  - Write down what you saw.
- [ ] **Step 6: Commit** — `Let the rival confirm match stats in the app`.

### Task 7: Cierre

- [ ] Run the backend in SQLite (`python -m pytest -q`) and in PostgreSQL (`dev_tools/local_pg.py`, checking that the `URL=[...]` line is not empty), then the app (`npx tsc --noEmit`, `npm test`). Keep the outputs.
- [ ] Add `docs/sprint-46.md` with what changed, the evidence labels and the test results.
- [ ] Commit `Document Sprint 46`.
