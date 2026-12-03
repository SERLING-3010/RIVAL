"""Láminas Tormenta Eléctrica y Titán: cada objetivo se cumple con lo justo y falla si falta un elemento."""

from datetime import timedelta

import pytest

from app.domain.legend_rules import LegendContext
from app.domain.legend_storm_titan import RAYO, TITAN
from tests.domain.legend_helpers import START, ctx, ev, live, many, manylive, measure, rec

F = False  # gol del rival
FINAL = dict(cup_id=7, cup_round=3, cup_final=True, cup_champion=True)


def _cup(whole_cup: int, played_conceded: int = 1) -> LegendContext:
    played = [rec(cup_id=7, cup_round=1, scored=3, conceded=played_conceded, cup_champion=True),
              rec(day=7, rival=2, scored=3, conceded=0, **FINAL)]
    return ctx(played, cup_conceded={(1, 7): whole_cup})


RAYO_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx([live(ev(minute=10), ev(minute=13))]), ctx([live(ev(minute=10), ev(minute=14))])),
    (2, ctx(manylive(5, ev(minute=9))), ctx([*manylive(4, ev(minute=9)), live(ev(minute=10), day=4)])),
    (3, ctx([live(ev(minute=26))]), ctx([live(ev(minute=27))])),
    (4, ctx([live(ev(minute=3), ev(minute=8), ev(minute=14))]),
     ctx([live(ev(minute=3), ev(minute=8), ev(minute=15))])),
    (5, ctx([live(ev(minute=4), day=0, rival=1), live(ev(minute=4), day=1, rival=2)]),
     ctx([live(ev(minute=4), day=0, rival=1), live(ev(minute=5), day=1, rival=2)])),
    (6, ctx([rec(day=i, rival=i % 3, goals=2 if i < 5 else 1) for i in range(10)]),
     ctx([rec(day=i, rival=i % 3, goals=2 if i < 5 else int(i < 9)) for i in range(10)])),
    (7, ctx(many(6)), ctx([*many(5), rec(day=5, goals=0)])),
    (8, ctx(manylive(5, ev(minute=10), ev(minute=40))),
     ctx([*manylive(4, ev(minute=10), ev(minute=40)), live(ev(minute=10), ev(minute=20), day=4)])),
    (9, ctx([live(ev(minute=2), **FINAL)]), ctx([live(ev(minute=2), **{**FINAL, "cup_champion": False})])),
    (10, ctx([rec(day=0, goals=15), rec(day=30, rival=2, goals=10), rec(day=60, rival=3, goals=5)]),
     ctx([rec(day=0, goals=15), rec(day=30, rival=2, goals=10), rec(day=61, rival=3, goals=5)])),
]

TITAN_CASES: list[tuple[int, LegendContext, LegendContext]] = [
    (1, ctx(many(10)), ctx([*many(9), rec(day=9, conceded=1)])),
    (2, ctx(many(5)), ctx([*many(4), rec(day=4, conceded=1)])),
    (3, ctx(many(5, scored=1)), ctx([*many(4, scored=1), rec(day=4, scored=2)])),
    (4, _cup(2), _cup(3)),
    (5, ctx(many(20, result="D")), ctx([*many(19, result="D"), rec(day=19, result="L")])),
    (6, ctx([rec(day=i * 6, rival=i % 3, conceded=1) for i in range(6)], now=START + timedelta(days=31)),
     ctx([rec(day=i * 6, rival=i % 3, conceded=2 if i == 3 else 1) for i in range(6)],
         now=START + timedelta(days=31))),
    (7, ctx(manylive(5, ev(F, minute=10), ev(minute=20), ev(minute=40), half_time=(1, 1))),
     ctx([*manylive(4, ev(F, minute=10), ev(minute=20), ev(minute=40), half_time=(1, 1)),
          live(ev(minute=10), ev(F, minute=30), ev(minute=40), day=4, rival=4, half_time=(1, 0))])),
    (8, ctx([rec(**FINAL)]), ctx([rec(conceded=1, **FINAL)])),
    (9, ctx(many(50)), ctx(many(49))),
    (10, ctx(many(10, stars_avg=4.0)), ctx([*many(9, stars_avg=4.0), rec(day=9, stars_avg=3.9)])),
]


@pytest.mark.parametrize(("n", "ok", "bad"), RAYO_CASES, ids=[f"rayo_{c[0]}" for c in RAYO_CASES])
def test_rayo(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(RAYO, n, ok).reached
    assert not measure(RAYO, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), TITAN_CASES, ids=[f"titan_{c[0]}" for c in TITAN_CASES])
def test_titan(n: int, ok: LegendContext, bad: LegendContext) -> None:
    assert measure(TITAN, n, ok).reached
    assert not measure(TITAN, n, bad).reached


def test_titan_only_for_keepers_and_defenders() -> None:
    assert TITAN.positions == frozenset({"GK", "DEF"})
    assert RAYO.positions is None


def test_two_match_streak_needs_two_rivals() -> None:
    same = [live(ev(minute=4), day=0, rival=1), live(ev(minute=4), day=1, rival=1)]
    assert not measure(RAYO, 5, ctx(same)).reached


def test_titan_cup_counts_the_whole_tournament() -> None:
    assert not measure(TITAN, 4, _cup(5)).reached  # sus partidos recibieron 1, la copa entera 5
    played = [rec(conceded=0, **FINAL)]
    assert not measure(TITAN, 4, ctx(played)).reached  # sin dato de la copa no se cumple


def test_storm_streak_breaks_on_a_match_without_live() -> None:
    gap = [live(ev(minute=4), day=0, rival=1), rec(day=1, rival=3), live(ev(minute=4), day=2, rival=2)]
    assert not measure(RAYO, 5, ctx(gap)).reached


def test_clean_second_half_needs_a_marked_half_time() -> None:
    goals = (ev(F, minute=10), ev(minute=20), ev(minute=40))
    assert not measure(TITAN, 7, ctx(manylive(5, *goals))).reached
    assert measure(TITAN, 7, ctx(manylive(5, *goals, half_time=(1, 1)))).reached
