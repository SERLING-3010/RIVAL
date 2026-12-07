"""Registro de las 8 láminas de leyenda: orden del lienzo, 10 objetivos cada una y avance por jugador."""

from app.domain.legends import ALL, CODES, progress
from tests.domain.legend_helpers import ctx, many


def test_eight_legends_in_canvas_order_with_ten_objectives() -> None:
    assert CODES == ("LEYENDA_FUEGO", "LEYENDA_HIELO", "LEYENDA_RAYO", "LEYENDA_TITAN",
                     "LEYENDA_HURACAN", "LEYENDA_VENENO", "LEYENDA_FANTASMA", "LEYENDA_ECLIPSE")
    assert all(len(legend.objectives) == 10 for legend in ALL)
    assert all(len(code) <= 20 for code in CODES)
    assert len({o.title for legend in ALL for o in legend.objectives}) == 80


def test_progress_gives_ten_results_per_legend() -> None:
    result = progress(ctx(many(3)))
    assert [legend.code for legend, _ in result] == list(CODES)
    assert all(len(items) == 10 for _, items in result)
    assert all(0 <= p.current <= p.target for _, items in result for p in items)
