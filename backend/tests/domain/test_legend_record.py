"""Pruebas del registro de partido y la línea de tiempo de las láminas de leyenda."""

from datetime import datetime

from app.domain.legend_record import (
    GoalEvent,
    LegendRecord,
    equalizers,
    in_last,
    in_stoppage,
    max_deficit,
    tie_breakers,
    winning_goal,
)


def _g(mine: bool, minute: int = 10, period: int = 1, added: int = 0, by_me: bool = False) -> GoalEvent:
    return GoalEvent(mine, by_me, period, minute, added, None)


def _rec(timeline: tuple[GoalEvent, ...] | None, result: str = "W", half: int | None = 25) -> LegendRecord:
    return LegendRecord(
        contract_id=1, played_at=datetime(2026, 1, 1), team_id=1, opponent_id=2, away=False,
        opponent_neighborhood="Centro", same_city=True, goals=0, scored=0, conceded=0, result=result,
        kinds={}, stars_avg=None, cup_id=None, cup_round=None, cup_final=False, cup_champion=False,
        as_guest=False, my_level_before=None, opp_level_before=None, my_level_after=None,
        opp_city_top=False, half_minutes=half, timeline=timeline, half_time=None,
    )


def test_winning_goal() -> None:
    third = _g(True, 40)
    tl = (_g(True, 5), _g(False, 10), _g(True, 30, 2, by_me=True), third)
    assert winning_goal(_rec(tl)) is tl[2]


def test_winning_goal_none_cases() -> None:
    assert winning_goal(_rec(None)) is None
    assert winning_goal(_rec((_g(True),), result="D")) is None


def test_tie_breakers_and_equalizers() -> None:
    tl = (
        _g(True, by_me=True), _g(False), _g(False), _g(True, by_me=True),
        _g(True), _g(True, by_me=True), _g(False),
    )
    # 1-0 (yo, rompe), 1-1, 1-2, 2-2 (yo, empata), 3-2 (no mío), 4-2 (yo, ya ganaba), 4-3
    r = _rec(tl)
    assert tie_breakers(r) == [tl[0]]
    assert equalizers(r) == [tl[3]]
    tl2 = (_g(False), _g(True, by_me=True), _g(True, by_me=True))
    assert tie_breakers(_rec(tl2)) == [tl2[2]]
    assert equalizers(_rec(tl2)) == [tl2[1]]
    assert tie_breakers(_rec(None)) == [] and equalizers(_rec(None)) == []


def test_max_deficit() -> None:
    tl = (_g(False), _g(False), _g(False), _g(True), _g(True), _g(True), _g(True))
    assert max_deficit(_rec(tl)) == 3
    assert max_deficit(_rec((_g(True),))) == 0
    assert max_deficit(_rec(None)) == 0


def test_stoppage_and_last() -> None:
    r = _rec(None)
    assert in_stoppage(_g(True, 52, 2, 2), r) and not in_stoppage(_g(True, 52, 1, 2), r)
    assert in_last(_g(True, 48, 2), r, 5) and not in_last(_g(True, 40, 2), r, 5)
    assert in_last(_g(True, 30, 2, 1), r, 5)


def test_free_mode_has_no_stoppage() -> None:
    r = _rec(None, half=None)
    e = _g(True, 90, 2, 3)
    assert not in_stoppage(e, r)
    assert not in_last(e, r, 5)
