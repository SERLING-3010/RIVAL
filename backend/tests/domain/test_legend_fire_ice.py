"""Láminas En Llamas y Bajo Cero: cada objetivo se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.legend_fire_ice import FUEGO, HIELO
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext
from tests.domain.legend_helpers import ctx, ev, live, many, manylive, measure, rec

F = False  # gol del rival
STOP = ev(minute=50, added=2)  # gol mío en el descuento del segundo tiempo
LEVELS = dict(my_level_before=1000.0)

FUEGO_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx(many(8, rivals=4)), ctx(many(8, rivals=3))),
    (2, ctx([live(ev(minute=10), ev(minute=15), ev(minute=20))]),
     ctx([live(ev(minute=10), ev(minute=15), ev(minute=21))])),
    (3, ctx([rec(day=0, goals=3), rec(day=15, rival=2, goals=3), rec(day=30, rival=3, goals=3)]),
     ctx([rec(day=0, goals=3), rec(day=15, rival=2, goals=3), rec(day=31, rival=3, goals=3)])),
    (4, ctx([rec(goals=5)]), ctx([rec(goals=4)])),
    (5, ctx([rec(day=0, goals=10), rec(day=10, rival=2, goals=10), rec(day=30, rival=3, goals=5)]),
     ctx([rec(day=0, goals=10), rec(day=10, rival=2, goals=10), rec(day=30, rival=3, goals=4)])),
    (6, ctx([live(ev(minute=1))]), ctx([live(ev(minute=2))])),
    (7, ctx([rec(kinds={"CABEZA": 1, "PENAL": 1, "TIRO_LIBRE": 1}), rec(kinds={"CHILENA": 1})]),
     ctx([rec(kinds={"CABEZA": 1, "PENAL": 1, "TIRO_LIBRE": 1})])),
    (8, ctx(many(10)), ctx([*many(9), rec(day=9, rival=0, result="D")])),
    (9, ctx(many(10, stars_avg=4.25)), ctx([*many(9, stars_avg=4.25), rec(day=9, stars_avg=4.0)])),
    (10, ctx([], month_awards={"2026-12", "2027-01"}), ctx([], month_awards={"2026-10", "2026-12"})),
]

def _pen(day: int, rival: int, scored: int, conceded: int) -> LegendRecord:
    """Partido con 2 penales míos confirmados."""
    return rec(day=day, rival=rival, goals=2, scored=scored, conceded=conceded, kinds={"PENAL": 2})


HIELO_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx(manylive(3, ev(F, minute=10), ev(minute=20), STOP)),
     ctx(manylive(2, ev(F, minute=10), ev(minute=20), STOP))),
    (2, ctx([live(ev(F, minute=5), ev(F, minute=6), ev(F, minute=7), ev(minute=30), ev(minute=35),
                  ev(minute=40), ev(minute=45))]),
     ctx([live(ev(F, minute=5), ev(F, minute=6), ev(minute=30), ev(minute=35), ev(minute=40))])),
    (3, ctx([rec(goals=2, scored=3, conceded=2, kinds={"PENAL": 2}), _pen(1, 2, 2, 1),
             rec(day=2, rival=3, scored=1, kinds={"PENAL": 1})]),
     ctx([rec(goals=2, scored=3, conceded=2, kinds={"PENAL": 2}), _pen(1, 2, 2, 0),
          rec(day=2, rival=3, scored=1, kinds={"PENAL": 1})])),
    (4, ctx([rec(kinds={"OLIMPICO": 1})]), ctx([rec(kinds={"TIRO_LIBRE": 1})])),
    (5, ctx(manylive(10, ev(minute=46))), ctx([*manylive(9, ev(minute=46)), live(ev(minute=45), day=9)])),
    (6, ctx([rec(cup_final=True, cup_champion=True)]), ctx([rec(cup_final=True, cup_champion=True, goals=0)])),
    (7, ctx(many(5, opp_level_before=1200.0, **LEVELS)),
     ctx([*many(4, opp_level_before=1200.0, **LEVELS), rec(day=4, opp_level_before=1199.0, **LEVELS)])),
    (8, ctx(manylive(5, ev(F, minute=5), ev(minute=30), ev(minute=40), half_time=(0, 1))),
     ctx(manylive(4, ev(F, minute=5), ev(minute=30), ev(minute=40), half_time=(0, 1)))),
    (9, ctx(many(15, result="D")), ctx([*many(14, result="D"), rec(day=14, rival=2, result="L")])),
    (10, ctx([rec(kinds={"CHILENA": 1}), rec(day=1, rival=2, kinds={"CHILENA": 1})]),
     ctx([rec(kinds={"CHILENA": 1}), rec(day=1, rival=2)])),
]


@pytest.mark.parametrize(("n", "ok", "bad"), FUEGO_CASES, ids=[f"fuego_{c[0]}" for c in FUEGO_CASES])
def test_fuego(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(FUEGO, n, ok).reached
    assert not measure(FUEGO, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), HIELO_CASES, ids=[f"hielo_{c[0]}" for c in HIELO_CASES])
def test_hielo(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(HIELO, n, ok).reached
    assert not measure(HIELO, n, bad).reached


def test_levels_missing_are_skipped() -> None:
    no_opp = many(5, my_level_before=1000.0, opp_level_before=None)
    no_mine = many(5, my_level_before=None, opp_level_before=1500.0)
    assert measure(HIELO, 7, ctx(no_opp)).current == 0
    assert measure(HIELO, 7, ctx(no_mine)).current == 0


def test_progress_is_capped_at_target() -> None:
    assert measure(FUEGO, 4, ctx([rec(goals=9)])).current == 5
    assert measure(FUEGO, 1, ctx(many(5, rivals=4))).current == 5
