"""Láminas Huracán y Veneno: cada objetivo se cumple con lo justo y falla si falta un elemento."""

from datetime import timedelta

import pytest

from app.domain.legend_hurricane_venom import HURACAN, VENENO
from app.domain.legend_rules import LegendContext
from tests.domain.legend_helpers import START, ctx, ev, live, many, manylive, measure, rec

F = False  # gol del rival
FINAL = dict(cup_id=7, cup_round=3, cup_final=True, cup_champion=True)
KO = dict(cup_id=7, cup_round=1)
TB = (ev(F, minute=5), ev(minute=10), ev(minute=40))  # pierdo 0-1, empato yo y gano yo


def _climb(after: float) -> LegendContext:
    return ctx([rec(my_level_before=1000.0, my_level_after=1050.0),
                rec(day=1, rival=2, my_level_before=1050.0, my_level_after=after)])


def _scorers(last: int) -> LegendContext:
    mates = [ev(me=False, minute=10 + i, scorer=s) for i, s in enumerate((11, 12, 13, last))]
    return ctx([live(ev(minute=5), *mates)])


def _cup_goals(middle: int) -> LegendContext:
    return ctx([rec(day=0, rival=1, **KO), rec(day=1, rival=5, goals=0),
                rec(day=2, rival=2, goals=middle, cup_id=7, cup_round=2), rec(day=3, rival=3, cup_id=7, cup_round=3)])


def _top(mate_goals: int) -> LegendContext:
    return ctx([rec(day=0, goals=3), rec(day=20, rival=2, goals=2)],
               teammate_goals={1: [(START + timedelta(days=10), 50, mate_goals)]})


HURACAN_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx([rec(scored=6, conceded=0)]), ctx([rec(scored=6, conceded=1)])),
    (2, ctx([live(ev(minute=10), ev(me=False, minute=12), ev(me=False, minute=15))]),
     ctx([live(ev(minute=10), ev(me=False, minute=12), ev(me=False, minute=16))])),
    (3, ctx(many(10, scored=3)), ctx([*many(9, scored=3), rec(day=9, scored=2)])),
    (4, ctx([rec(scored=3, **FINAL)]), ctx([rec(scored=3, conceded=1, **FINAL)])),
    (5, ctx([rec(goals=2, scored=5)]), ctx([rec(goals=2, scored=4)])),
    (6, ctx([rec(day=0, scored=20), rec(day=15, rival=2, scored=20), rec(day=30, rival=3, scored=10)]),
     ctx([rec(day=0, scored=20), rec(day=15, rival=2, scored=20), rec(day=31, rival=3, scored=10)])),
    (7, ctx(manylive(10, ev(me=False, minute=10), ev(me=False, minute=40))),
     ctx([*manylive(9, ev(me=False, minute=10), ev(me=False, minute=40)), live(ev(minute=10), day=9)])),
    (8, ctx([rec(day=i * 4, rival=i) for i in range(8)]), ctx([rec(day=i * 4, rival=i % 7) for i in range(8)])),
    (9, _climb(1300.0), _climb(1299.0)),
    (10, _scorers(14), _scorers(13)),
]

VENENO_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx(manylive(5, ev(minute=5), ev(F, minute=10), ev(minute=15))),
     ctx([*manylive(4, ev(minute=5), ev(F, minute=10), ev(minute=15)), live(ev(minute=5), ev(minute=15), day=4)])),
    (2, ctx(many(5, scored=1)), ctx([*many(4, scored=1), rec(day=4, scored=1, goals=0)])),
    (3, ctx([live(*TB, **KO)]), ctx([live(*TB)])),
    (4, ctx(manylive(5, ev(F, minute=5), ev(minute=10), ev(minute=41))),
     ctx([*manylive(4, ev(F, minute=5), ev(minute=10), ev(minute=41)),
          live(ev(F, minute=5), ev(minute=10), ev(minute=40), day=4)])),
    (5, ctx(manylive(5, ev(F, minute=5), ev(minute=10))), ctx(manylive(4, ev(F, minute=5), ev(minute=10)))),
    (6, ctx([rec(day=i, rival=i, goals=5, scored=5, conceded=4) for i in range(3)]),
     ctx([rec(day=i, rival=i, goals=5, scored=5, conceded=4 if i < 2 else 3) for i in range(3)])),
    (7, ctx([live(*TB)]), ctx([live(ev(F, minute=5), ev(minute=10), ev(me=False, minute=40))])),
    (8, _cup_goals(1), _cup_goals(0)),
    (9, ctx(manylive(3, ev(F, minute=5), ev(me=False, minute=10), ev(minute=40), half_time=(1, 1))),
     ctx(manylive(2, ev(F, minute=5), ev(me=False, minute=10), ev(minute=40), half_time=(1, 1)))),
    (10, _top(4), _top(5)),
]


@pytest.mark.parametrize(("n", "ok", "bad"), HURACAN_CASES, ids=[f"huracan_{c[0]}" for c in HURACAN_CASES])
def test_huracan(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(HURACAN, n, ok).reached
    assert not measure(HURACAN, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), VENENO_CASES, ids=[f"veneno_{c[0]}" for c in VENENO_CASES])
def test_veneno(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(VENENO, n, ok).reached
    assert not measure(VENENO, n, bad).reached


def test_climb_counts_only_the_first_team() -> None:
    other = rec(day=2, rival=3, team_id=2, my_level_before=900.0, my_level_after=2000.0)
    assert not measure(HURACAN, 9, ctx([*_climb(1299.0).records, other])).reached


def test_cup_winner_without_timeline_needs_one_nil_with_my_goal() -> None:
    assert measure(VENENO, 3, ctx([rec(scored=1, **KO)])).reached
    assert not measure(VENENO, 3, ctx([rec(scored=2, **KO)])).reached


def test_top_scorer_needs_teammate_data() -> None:
    assert not measure(VENENO, 10, ctx([rec(day=0, goals=5)])).reached
