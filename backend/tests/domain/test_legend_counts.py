"""Objetivos de conteo: piden 3 rivales distintos entre los partidos que suman, y las fechas van ordenadas."""

from dataclasses import replace

import pytest

from app.domain.legend_fire_ice import FUEGO, HIELO
from app.domain.legend_ghost_eclipse import ECLIPSE, FANTASMA
from app.domain.legend_hurricane_venom import HURACAN, VENENO
from app.domain.legend_rules import Legend, LegendContext
from app.domain.legend_storm_titan import RAYO, TITAN
from tests.domain.legend_helpers import ctx, measure, rec
from tests.domain.test_legend_fire_ice import FUEGO_CASES, HIELO_CASES
from tests.domain.test_legend_ghost_eclipse import ECLIPSE_CASES, FANTASMA_CASES
from tests.domain.test_legend_hurricane_venom import HURACAN_CASES, VENENO_CASES
from tests.domain.test_legend_storm_titan import RAYO_CASES, TITAN_CASES

Cases = list[tuple[int, LegendContext, LegendContext]]
COUNTS: list[tuple[Legend, Cases, tuple[int, ...]]] = [
    (RAYO, RAYO_CASES, (2, 6, 8, 10)), (TITAN, TITAN_CASES, (1, 3, 6, 7, 9)),
    (FUEGO, FUEGO_CASES, (3, 5)), (HIELO, HIELO_CASES, (1, 3, 5, 7, 8, 10)),
    (HURACAN, HURACAN_CASES, (6, 7)), (VENENO, VENENO_CASES, (1, 2, 4, 5, 6, 9)),
    (FANTASMA, FANTASMA_CASES, (2, 6, 9)), (ECLIPSE, ECLIPSE_CASES, (1, 7)),
]
SINGLE = [(legend, n, ok) for legend, cases, ns in COUNTS for n, ok, _bad in cases if n in ns]


def _one_rival(c: LegendContext) -> LegendContext:
    return replace(c, records=[replace(r, opponent_id=99) for r in c.records])


@pytest.mark.parametrize(("legend", "n", "ok"), SINGLE, ids=[f"{lg.code}_{n}" for lg, n, _ok in SINGLE])
def test_count_objectives_need_varied_rivals(legend: Legend, n: int, ok: LegendContext) -> None:
    assert measure(legend, n, ok).reached
    assert not measure(legend, n, _one_rival(ok)).reached  # un único rival amigo no completa el objetivo


def test_rivals_only_from_matches_that_count() -> None:
    padding = [rec(day=20 + i, rival=10 + i, conceded=1) for i in range(5)]  # rivales que no suman
    clean = [rec(day=i, rival=1) for i in range(10)]
    assert not measure(TITAN, 1, ctx([*clean, *padding])).reached


def test_window_days_uses_played_order() -> None:  # el partido del día 10 se confirmó al final
    late = [rec(day=0, goals=10), rec(day=40, rival=2, goals=1), rec(day=10, rival=2, goals=10),
            rec(day=20, rival=3, goals=5)]
    assert measure(FUEGO, 5, ctx(late)).reached


def test_comeback_uses_played_order() -> None:  # jugó el día 35 sin marcar; se confirmó después del 40
    late = [rec(day=0), rec(day=40, rival=2), rec(day=35, rival=3, goals=0)]
    assert not measure(FANTASMA, 1, ctx(late)).reached


def test_window_rivals_only_from_matches_that_count() -> None:  # 15 goles, todos contra el mismo rival
    chunk = [rec(day=i, rival=1 if i < 5 else i, goals=3 if i < 5 else 0) for i in range(10)]
    assert not measure(RAYO, 6, ctx(chunk)).reached
