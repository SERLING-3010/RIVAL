"""Cartas 99 de medios: cada objetivo se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain.elite99_mids import AJEDRECISTA, ARQUITECTO, COLIBRI, FRANCOTIRADOR, METRONOMO
from app.domain.elite99_rules import Elite99Context
from app.domain.legend_rules import Legend
from tests.domain.elite99_mids_cases import (
    AJEDRECISTA_CASES, ARQUITECTO_CASES, COLIBRI_CASES, FRANCOTIRADOR_CASES, METRONOMO_CASES,
)
from tests.domain.elite99_testing import ectx, emeasure
from tests.domain.legend_helpers import many, rec

ALL = [
    (AJEDRECISTA, AJEDRECISTA_CASES), (ARQUITECTO, ARQUITECTO_CASES), (COLIBRI, COLIBRI_CASES),
    (FRANCOTIRADOR, FRANCOTIRADOR_CASES), (METRONOMO, METRONOMO_CASES),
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
        ("C99_AJEDRECISTA", "El Ajedrecista"), ("C99_ARQUITECTO", "El Arquitecto"),
        ("C99_COLIBRI", "El Colibrí"), ("C99_FRANCOTIRADOR", "El Francotirador"),
        ("C99_METRONOMO", "El Metrónomo"),
    ]
    assert all(g.positions == frozenset({"MID"}) for g, _ in ALL)


def test_objective_titles_end_with_a_period() -> None:
    assert all(o.title.endswith(".") for legend, _ in ALL for o in legend.objectives)


def test_same_rival_does_not_complete_totals() -> None:
    assert not emeasure(AJEDRECISTA.objectives[0], ectx(many(5, rivals=1, assists=5))).reached
    assert not emeasure(AJEDRECISTA.objectives[7], ectx(many(60, rivals=1))).reached


def test_unbeaten_streak_with_a_defeat_in_the_middle_is_not_reached() -> None:
    draws = dict(result="D")
    records = [*many(6, **draws), rec(day=6, rival=0, result="L"), *[rec(day=7 + i, rival=i % 3, **draws) for i in range(6)]]
    assert not emeasure(AJEDRECISTA.objectives[9], ectx(records)).reached


def test_assist_streak_with_a_gap_in_the_middle_is_not_reached() -> None:
    records = [*many(2, assists=1), rec(day=2, rival=2, assists=0), *[rec(day=3 + i, rival=i % 3, assists=1) for i in range(2)]]
    assert not emeasure(ARQUITECTO.objectives[6], ectx(records)).reached


def test_attendance_broken_by_a_missed_team_match_is_not_reached() -> None:
    played = many(30)
    order = [r.contract_id for r in played[:15]] + [999] + [r.contract_id for r in played[15:]]
    assert not emeasure(COLIBRI.objectives[1], ectx(played, team_matches={1: order})).reached
