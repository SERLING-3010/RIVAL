"""Familia 99 (Tarea 2): corte por apertura, meses posteriores y objetivos de títulos."""

from datetime import datetime, timedelta

from app.domain.elite99_helpers import cup_scorer, leader_wins, leagues, month_titles
from app.domain.elite99_rules import months_after, since
from app.domain.legend_rules import LegendContext
from tests.domain.elite99_testing import ectx, emeasure
from tests.domain.legend_helpers import rec

OPEN = datetime(2026, 3, 15, 12, 0, 0)


def test_since_cuts_by_played_at() -> None:
    same = rec(played_at=OPEN)
    before = rec(played_at=OPEN - timedelta(seconds=1))
    after = rec(played_at=OPEN + timedelta(days=1))
    assert since([before, same, after], OPEN) == [same, after]


def test_months_after_excludes_unlock_month() -> None:
    assert months_after({"2026-03"}, OPEN) == 0
    assert months_after({"2026-02", "2026-03", "2026-04", "2027-01"}, OPEN) == 2


def test_leagues_counts_context() -> None:
    goal = leagues("2 ligas ganadas.", 2)
    one = emeasure(goal, ectx([], league_titles=frozenset({1})))
    two = emeasure(goal, ectx([], league_titles=frozenset({1, 2})))
    assert (one.current, one.target, one.reached) == (1, 2, False)
    assert (two.current, two.reached) == (2, True)


def test_leader_wins_needs_win() -> None:
    draw = rec(rival=1, result="D", scored=1, conceded=1)
    win = rec(rival=2, result="W")
    goal = leader_wins("2 victorias contra el primero.", 2)
    got = emeasure(goal, ectx([draw, win], vs_leader=frozenset({draw.contract_id, win.contract_id})))
    assert (got.current, got.reached) == (1, False)


def test_extra_objectives_zero_on_plain_legend_context() -> None:
    plain = LegendContext(records=[rec()], month_awards=set(), team_matches={}, position=None)
    for goal in (leagues("a.", 1), cup_scorer("b.", 1), month_titles("c.", 1), leader_wins("d.", 1)):
        got = emeasure(goal, plain)
        assert (got.current, got.reached) == (0, False)
