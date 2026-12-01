"""Láminas Fantasma y Eclipse: cada objetivo se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.legend_ghost_eclipse import ECLIPSE, FANTASMA
from app.domain.legend_rules import LegendContext
from tests.domain.legend_helpers import ctx, ev, live, many, manylive, measure, rec

F = False  # gol del rival
FINAL = dict(cup_id=7, cup_round=3, cup_final=True, cup_champion=True)
AWAY = dict(away=True)


def _attendance(skip: int | None) -> LegendContext:
    played = [rec(day=i, rival=i % 3, contract_id=100 + i) for i in range(15) if i != skip]
    return ctx(played, team_matches={1: list(range(100, 115))})


def _away_run(last: str) -> LegendContext:
    out = []
    for i in range(5):
        out += [rec(day=2 * i, rival=i % 3, result=last if i == 4 else "W", **AWAY),
                rec(day=2 * i + 1, rival=5, result="L")]
    return ctx(out)


FANTASMA_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx([rec(day=0), rec(day=30, rival=2)]), ctx([rec(day=0), rec(day=29, rival=2)])),
    (2, ctx([rec(kinds={"CABEZA": 3}), rec(rival=2, kinds={"CABEZA": 1}), rec(rival=3, kinds={"CABEZA": 1})]),
     ctx([rec(kinds={"CABEZA": 3}), rec(rival=2, kinds={"CABEZA": 1}), rec(rival=3)])),
    (3, ctx([live(ev(minute=50, added=1, kind="CABEZA"))]), ctx([live(ev(minute=50, added=1, kind="PENAL"))])),
    (4, ctx([rec(team_id=t, as_guest=True) for t in (2, 3, 4)]),
     ctx([rec(team_id=t, as_guest=True) for t in (2, 3, 3)])),
    (5, ctx([rec(opponent_neighborhood=n) for n in "ABCD"]), ctx([rec(opponent_neighborhood=n) for n in "ABCC"])),
    (6, ctx([rec(day=i, rival=i, cup_id=i, cup_final=True) for i in range(3)]),
     ctx([rec(day=i, rival=i, cup_id=i, cup_final=True, goals=int(i < 2)) for i in range(3)])),
    (7, _attendance(None), _attendance(7)),
    (8, ctx([rec(day=0), rec(day=5, team_id=2)]), ctx([rec(day=0), rec(day=31, team_id=2)])),
    (9, ctx(manylive(5, ev(minute=30))),
     ctx([*manylive(4, ev(minute=30)), live(ev(me=False, minute=10), ev(minute=30), day=4)])),
    (10, ctx([rec(day=i, rival=i) for i in range(10)]), ctx([rec(day=i, rival=i % 9) for i in range(10)])),
]

ECLIPSE_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx(many(10, **AWAY)), ctx([*many(9, **AWAY), rec(day=9)])),
    (2, ctx([rec(opp_city_top=True, **AWAY)]), ctx([rec(opp_city_top=True, same_city=False, **AWAY)])),
    (3, _away_run("W"), _away_run("D")),
    (4, ctx([rec(**FINAL, **AWAY)]), ctx([rec(**FINAL)])),
    (5, ctx([rec(scored=4, **AWAY)]), ctx([rec(scored=4, conceded=1, **AWAY)])),
    (6, ctx([live(ev(F, minute=5), ev(minute=30), ev(minute=40), half_time=(0, 1), **AWAY)]),
     ctx([live(ev(F, minute=5), ev(minute=30), ev(minute=40), half_time=(0, 1))])),
    (7, ctx(many(10, result="L", **AWAY)), ctx([*many(9, result="L", **AWAY), rec(day=9, goals=0, **AWAY)])),
    (8, ctx(many(12, result="D", **AWAY)), ctx([*many(11, result="D", **AWAY), rec(day=11, result="L", **AWAY)])),
    (9, ctx([rec(day=i, rival=i, **AWAY) for i in range(8)]), ctx([rec(day=i, rival=i % 7, **AWAY) for i in range(8)])),
    (10, ctx([rec(goals=3, **AWAY)]), ctx([rec(goals=2, **AWAY)])),
]


@pytest.mark.parametrize(("n", "ok", "bad"), FANTASMA_CASES, ids=[f"fantasma_{c[0]}" for c in FANTASMA_CASES])
def test_fantasma(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(FANTASMA, n, ok).reached
    assert not measure(FANTASMA, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), ECLIPSE_CASES, ids=[f"eclipse_{c[0]}" for c in ECLIPSE_CASES])
def test_eclipse(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(ECLIPSE, n, ok).reached
    assert not measure(ECLIPSE, n, bad).reached


def test_attendance_progress_is_the_longest_run() -> None:
    assert measure(FANTASMA, 7, _attendance(7)).current == 7


def test_stoppage_header_only_in_the_second_half() -> None:  # sin descanso marcado, todo queda en el 1.er tiempo
    assert not measure(FANTASMA, 3, ctx([live(ev(minute=25, added=1, kind="CABEZA"))])).reached
    assert measure(FANTASMA, 3, ctx([live(ev(minute=50, added=1, kind="CABEZA"))])).reached
