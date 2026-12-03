"""Ventanas limpias cerradas (regla AD): Fraguado (Hormigón 8) y la ventana de 30 días de Titán (objetivo 6).

Ningún partido dentro de [primero, primero + N días] puede recibir más de un gol, y la ventana tiene que
haber terminado: un partido posterior al día N o el reloj del contexto pasado ese día.
"""

from datetime import timedelta

from app.domain.legend_storm_titan import TITAN
from app.domain.prodigy_hormigon import HORMIGON
from tests.domain.legend_helpers import START, ctx, measure, rec
from tests.domain.prodigy_helpers import pctx, pmeasure

LATE = START + timedelta(days=400)


def _fifteen_in_twenty_days() -> list:
    return [rec(day=i * 20 // 14, rival=i % 3, scored=3, conceded=1) for i in range(15)]


def test_fraguado_breaks_on_a_bad_match_inside_the_90_days() -> None:
    """El caso de la revisión: 15 partidos recibiendo 1 en los días 0–20 y luego 3 recibidos el día 25."""
    records = [*_fifteen_in_twenty_days(), rec(day=25, rival=1, scored=0, conceded=3, result="L")]
    assert not pmeasure(HORMIGON, 8, pctx(records, now=LATE)).reached


def test_fraguado_met_when_the_window_is_closed_by_a_later_match() -> None:
    records = [*_fifteen_in_twenty_days(), rec(day=95, rival=1, scored=0, conceded=3, result="L")]
    assert pmeasure(HORMIGON, 8, pctx(records)).reached  # sin reloj: lo cierra el partido del día 95


def test_fraguado_waits_until_day_90() -> None:
    records = _fifteen_in_twenty_days()
    assert not pmeasure(HORMIGON, 8, pctx(records)).reached  # ventana abierta, sin reloj
    assert not pmeasure(HORMIGON, 8, pctx(records, now=START + timedelta(days=89))).reached
    assert pmeasure(HORMIGON, 8, pctx(records, now=START + timedelta(days=90))).reached


def test_titan_window_breaks_on_a_bad_match_inside_the_30_days() -> None:
    six = [rec(day=i * 2, rival=i % 3, conceded=1) for i in range(6)]
    assert not measure(TITAN, 6, ctx([*six, rec(day=20, rival=1, conceded=3, result="L")], now=LATE)).reached
    assert measure(TITAN, 6, ctx([*six, rec(day=31, rival=1, conceded=3, result="L")])).reached
    assert not measure(TITAN, 6, ctx(six, now=START + timedelta(days=29))).reached
    assert measure(TITAN, 6, ctx(six, now=START + timedelta(days=30))).reached
