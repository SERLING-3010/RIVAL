"""Cartas 99 de delanteros y goleadores: cada objetivo se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.elite99_forwards import ALIEN, ANDROIDE, CABRA, TORTUGA
from app.domain.elite99_rules import Elite99Context
from app.domain.elite99_strikers import FARAON, LOBO, MAGO, RINOCERONTE
from app.domain.legend_rules import Legend
from tests.domain.elite99_forwards_cases import ALIEN_CASES, ANDROIDE_CASES, CABRA_CASES, TORTUGA_CASES
from tests.domain.elite99_strikers_cases import FARAON_CASES, LOBO_CASES, MAGO_CASES, RINOCERONTE_CASES
from tests.domain.elite99_testing import ectx, emeasure
from tests.domain.legend_helpers import many, rec

ALL = [
    (CABRA, CABRA_CASES), (ALIEN, ALIEN_CASES), (ANDROIDE, ANDROIDE_CASES), (TORTUGA, TORTUGA_CASES),
    (MAGO, MAGO_CASES), (FARAON, FARAON_CASES), (RINOCERONTE, RINOCERONTE_CASES), (LOBO, LOBO_CASES),
]
PARAMS = [pytest.param(legend, n, ok, bad, id=f"{legend.code}_{n}")
          for legend, cases in ALL for n, ok, bad in cases]


@pytest.mark.parametrize(("legend", "n", "ok", "bad"), PARAMS)
def test_objective_reaches_and_falls_one_short(legend: Legend, n: int, ok: Elite99Context, bad: Elite99Context) -> None:
    objective = legend.objectives[n - 1]
    assert emeasure(objective, ok).reached
    assert not emeasure(objective, bad).reached


def test_every_card_has_ten_cases_in_order() -> None:
    for legend, cases in ALL:
        assert len(legend.objectives) == 10
        assert [c[0] for c in cases] == list(range(1, 11))


def test_codes_titles_and_positions() -> None:
    assert [(g.code, g.title) for g, _ in ALL] == [
        ("C99_CABRA", "La Cabra"), ("C99_ALIEN", "El Alien"), ("C99_ANDROIDE", "El Androide"),
        ("C99_TORTUGA", "La Tortuga Guerrera"), ("C99_MAGO", "El Mago"), ("C99_FARAON", "El Faraón"),
        ("C99_RINOCERONTE", "El Rinoceronte"), ("C99_LOBO", "El Lobo"),
    ]
    assert all(g.positions == frozenset({"FWD"}) for g, _ in ALL)


def test_objective_titles_end_with_a_period() -> None:
    assert all(o.title.endswith(".") for legend, _ in ALL for o in legend.objectives)


def test_same_rival_does_not_complete_totals() -> None:
    assert not emeasure(CABRA.objectives[2], ectx(many(20, rivals=1, goals=3))).reached
    assert not emeasure(LOBO.objectives[6], ectx(many(10, rivals=1, goals=3))).reached


def test_scoring_streak_with_a_dry_match_in_the_middle_is_not_reached() -> None:
    records = [*many(5), rec(day=5, rival=2, goals=0), *[rec(day=6 + i, rival=i % 3) for i in range(5)]]
    assert not emeasure(CABRA.objectives[8], ectx(records)).reached
    assert not emeasure(LOBO.objectives[5], ectx(records)).reached


def test_goals_spread_beyond_the_window_do_not_count() -> None:
    spread = [rec(day=i * 10, rival=i % 3, goals=2) for i in range(6)]
    assert not emeasure(ANDROIDE.objectives[5], ectx(spread)).reached
    far = [rec(day=i * 20, rival=i % 3, goals=3) for i in range(10)]
    assert not emeasure(LOBO.objectives[8], ectx(far)).reached


def test_away_goals_at_home_do_not_count() -> None:
    assert not emeasure(TORTUGA.objectives[6], ectx(many(5, goals=3))).reached


def test_goal_and_assist_must_come_in_the_same_match() -> None:
    split = [rec(day=i, rival=i % 3, **(dict(goals=1, assists=0) if i % 2 else dict(goals=0, assists=1)))
             for i in range(20)]
    assert not emeasure(ALIEN.objectives[5], ectx(split)).reached
