"""Prodigio Holograma y registro de las 7 cartas: cada desafío se cumple con lo justo y falla si falta uno."""

import pytest

from app.domain import prodigies
from app.domain.legend_record import LegendRecord
from app.domain.prodigy_holograma import HOLOGRAMA
from app.domain.prodigy_rules import ProdigyContext
from tests.domain.legend_helpers import ev, live, many, manylive, rec
from tests.domain.prodigy_helpers import Case, pctx, pmeasure

F = False  # gol del rival
ROUNDS = {(1, 7): frozenset({1, 2, 3})}  # el equipo 1 jugó las rondas 1, 2 y la final (3) de la copa 7
GLITCH = (ev(F, minute=30), ev(F, minute=35), ev(minute=40), ev(minute=45), ev(minute=48))  # 0-2 en el 2.º, 3-2


def _cup_run(goals_in_round_2: int) -> list[LegendRecord]:
    """Copa 7 ganada: rondas 1, 2 y la final (3)."""
    return [rec(cup_id=7, cup_round=1, cup_champion=True),
            rec(day=1, rival=2, cup_id=7, cup_round=2, cup_champion=True, goals=goals_in_round_2),
            rec(day=2, rival=3, cup_id=7, cup_round=3, cup_final=True, cup_champion=True)]


def _checked(on_sheet: int, elsewhere: int, rivals: int = 3) -> ProdigyContext:
    """50 partidos confirmados en su planilla; check-in en `on_sheet` de ellos y en `elsewhere` partidos que no
    están en sus registros (sin confirmar, cancelados o fuera de la planilla); estos llevan ids negativos,
    que `rec` nunca genera."""
    records = many(50, rivals=rivals)
    ids = {r.contract_id for r in records[:on_sheet]} | {-1 - i for i in range(elsewhere)}
    return pctx(records, checked_in=frozenset(ids))


HOLOGRAMA_CASES: list[Case] = [
    (1, pctx(manylive(30, ev(minute=10))), pctx([*manylive(29, ev(minute=10)), rec(day=29, rival=2)])),
    (2, pctx(many(12, stars_avg=4.5)), pctx([*many(11, stars_avg=4.5), rec(day=11, rival=2, stars_avg=4.4)])),
    (3, pctx([live(ev(minute=m), day=i, rival=i) for i, m in enumerate((10, 11, 12))]),
     pctx([live(ev(minute=m), day=i, rival=i) for i, m in enumerate((10, 11, 13))])),
    (4, pctx([live(ev(minute=5), ev(minute=10), ev(minute=30), half_time=(2, 0))]),
     pctx([live(ev(minute=5), ev(minute=10), ev(minute=20), half_time=(3, 0))])),
    (5, pctx(manylive(3, ev(minute=10), ev(minute=41))),
     pctx([*manylive(2, ev(minute=10), ev(minute=41)), live(ev(minute=11), ev(minute=41), day=2, rival=2)])),
    (6, pctx([rec(day=0, team_id=1), rec(day=10, rival=2, team_id=2), rec(day=20, rival=3, team_id=3)]),
     pctx([rec(day=0, team_id=1), rec(day=10, rival=2, team_id=2), rec(day=31, rival=3, team_id=3)])),
    (7, pctx([rec(rival=5, scored=2, conceded=1), rec(day=1, rival=6), rec(day=2, rival=5, scored=2, conceded=1)]),
     pctx([rec(rival=5, scored=2, conceded=1), rec(day=1, rival=5, scored=3, conceded=1),
           rec(day=2, rival=5, scored=2, conceded=1)])),
    (8, pctx(manylive(3, *GLITCH, half_time=(0, 0))),
     pctx([*manylive(2, *GLITCH, half_time=(0, 0)),
           live(ev(F, minute=5), ev(F, minute=10), ev(minute=15), ev(minute=20), ev(minute=40), half_time=(2, 2),
                day=2, rival=2)])),
    (9, _checked(50, 0), _checked(49, 5)),
    (10, pctx(_cup_run(1), cup_rounds=ROUNDS), pctx(_cup_run(0), cup_rounds=ROUNDS)),
    (11, pctx([], event_codes=frozenset({f"E{i}" for i in range(6)})),
     pctx([], event_codes=frozenset({f"E{i}" for i in range(5)}))),
    (12, pctx([rec(day=i, rival=i) for i in range(30)]),
     pctx([*[rec(day=i, rival=i) for i in range(29)], rec(day=29, rival=0)])),
    (13, pctx([], legends_owned=frozenset({f"LEYENDA_{i}" for i in range(5)})),
     pctx([], legends_owned=frozenset({f"LEYENDA_{i}" for i in range(4)}))),
    (14, pctx([], jm_years=frozenset({"2025", "2026"}), once_years=frozenset({"2026"})),
     pctx([], jm_years=frozenset({"2025"}), once_years=frozenset({"2026"}))),
    (15, pctx(many(30, result="D", scored=1, conceded=1)),
     pctx([*many(29, result="D", scored=1, conceded=1), rec(day=29, rival=2, result="L", scored=0, conceded=1)])),
]


@pytest.mark.parametrize(("n", "ok", "bad"), HOLOGRAMA_CASES, ids=[f"holograma_{c[0]}" for c in HOLOGRAMA_CASES])
def test_holograma(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(HOLOGRAMA, n, ok).reached
    assert not pmeasure(HOLOGRAMA, n, bad).reached


def test_dos_pantallas_needs_a_marked_half_time() -> None:
    assert not pmeasure(HOLOGRAMA, 4, pctx([live(ev(minute=5), ev(minute=10), ev(minute=30))])).reached


def test_proyeccion_de_copa_needs_every_round_the_team_played() -> None:
    """Solo la final (refuerzo o préstamo) no alcanza: cuentan las rondas que jugó su equipo."""
    assert not pmeasure(HOLOGRAMA, 10, pctx(_cup_run(1)[2:], cup_rounds=ROUNDS)).reached
    assert not pmeasure(HOLOGRAMA, 10, pctx(_cup_run(1))).reached  # sin rondas del equipo, no cuenta
    assert not pmeasure(HOLOGRAMA, 10, pctx(_cup_run(1)[:2], cup_rounds={(1, 7): frozenset({1, 2})})).reached


def test_registry_has_seven_cards_with_fifteen_challenges() -> None:
    assert prodigies.CODES == ("PRODIGIO_VOLTAJE", "PRODIGIO_ESCARCHA", "PRODIGIO_BRASA", "PRODIGIO_CENIZA",
                               "PRODIGIO_NEON", "PRODIGIO_HORMIGON", "PRODIGIO_HOLOGRAMA")
    assert prodigies.MIN_MEDIA == {"PRODIGIO_VOLTAJE": 95, "PRODIGIO_ESCARCHA": 95, "PRODIGIO_BRASA": 96,
                                   "PRODIGIO_CENIZA": 96, "PRODIGIO_NEON": 97, "PRODIGIO_HORMIGON": 97,
                                   "PRODIGIO_HOLOGRAMA": 97}
    lives = [{i + 1 for i, o in enumerate(card.objectives) if o.live} for card in prodigies.ALL]
    assert lives == [{1, 2, 6, 8}, {3, 6, 13, 15}, {7, 11}, {2, 3, 4, 8, 9, 14}, set(), {7}, {3, 4, 5, 8}]
    assert all(card.positions is None and len(card.objectives) == 15 for card in prodigies.ALL)
    rows = prodigies.progress(pctx(many(3)))
    assert [card.code for card, _ in rows] == list(prodigies.CODES) and all(len(p) == 15 for _, p in rows)


def test_conexion_estable_counts_only_confirmed_sheet_matches_and_varied_rivals() -> None:
    assert not pmeasure(HOLOGRAMA, 9, _checked(0, 60)).reached  # 60 check-ins, ninguno en su planilla confirmada
    assert pmeasure(HOLOGRAMA, 9, _checked(0, 60)).current == 0
    assert not pmeasure(HOLOGRAMA, 9, _checked(50, 0, rivals=1)).reached  # siempre el mismo rival
