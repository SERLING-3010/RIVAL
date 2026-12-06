"""Cartas 99 de arqueros y defensas: cada objetivo se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.elite99_defenders import CANON, COLOSO, GLADIADOR, LEON
from app.domain.elite99_keepers import ANGEL, GIGANTE, PULPO
from app.domain.elite99_rules import Elite99Context
from app.domain.legend_rules import Legend
from tests.domain.elite99_defenders_cases import CANON_CASES, COLOSO_CASES, GLADIADOR_CASES, LEON_CASES
from tests.domain.elite99_keepers_cases import ANGEL_CASES, GIGANTE_CASES, PULPO_CASES
from tests.domain.elite99_testing import ectx, emeasure
from tests.domain.legend_helpers import many, rec

ALL = [
    (GIGANTE, GIGANTE_CASES), (PULPO, PULPO_CASES), (ANGEL, ANGEL_CASES),
    (GLADIADOR, GLADIADOR_CASES), (COLOSO, COLOSO_CASES), (LEON, LEON_CASES), (CANON, CANON_CASES),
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
        ("C99_GIGANTE", "El Gigante"), ("C99_PULPO", "El Pulpo"), ("C99_ANGEL", "El Ángel"),
        ("C99_GLADIADOR", "El Gladiador"), ("C99_COLOSO", "El Coloso"), ("C99_LEON", "El León"),
        ("C99_CANON", "El Cañón"),
    ]
    assert all(g.positions == frozenset({"GK"}) for g, _ in ALL[:3])
    assert all(g.positions == frozenset({"DEF"}) for g, _ in ALL[3:])


def test_objective_titles_end_with_a_period() -> None:
    assert all(o.title.endswith(".") for legend, _ in ALL for o in legend.objectives)


def test_same_rival_does_not_complete_totals() -> None:
    assert not emeasure(GIGANTE.objectives[1], ectx(many(20, rivals=1))).reached
    assert not emeasure(PULPO.objectives[9], ectx(many(60, rivals=1))).reached


def test_streak_needs_consecutive_matches() -> None:
    records = [*many(2), rec(day=2, rival=2, conceded=1), *[rec(day=3 + i, rival=i % 3) for i in range(3)]]
    assert not emeasure(GIGANTE.objectives[2], ectx(records)).reached
