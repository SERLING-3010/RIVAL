"""Familia 99 (Tarea 2): contexto del jugador para sus 20 cartas, sobre el de las láminas de leyenda.

La familia se abre con media 90; solo cuentan los partidos jugados desde la apertura (`since`).
"""

from dataclasses import dataclass
from datetime import datetime

from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext
from app.domain.prodigy_helpers import month_index, month_key

ELITE99_MIN_MEDIA = 90


@dataclass(frozen=True)
class Elite99Context(LegendContext):
    unlocked_at: datetime | None = None  # primera vez que se detectó la media 90; no se recalcula
    month_titles: int = 0  # cartas «Jugador del Mes» ganadas desde la apertura
    league_titles: frozenset[int] = frozenset()  # ids de las ligas que ganó su equipo
    cup_top_scorer: frozenset[int] = frozenset()  # ids de las copas en que fue el goleador
    vs_leader: frozenset[int] = frozenset()  # contratos en que el rival era el primero de la tabla


def since(records: list[LegendRecord], unlocked_at: datetime) -> list[LegendRecord]:
    """Partidos jugados desde la apertura (el del mismo instante cuenta), en el mismo orden."""
    return [r for r in records if r.played_at >= unlocked_at]


def months_after(month_awards: set[str], unlocked_at: datetime) -> int:
    """Meses «AAAA-MM» con carta, estrictamente posteriores al mes de la apertura."""
    opened = month_index(unlocked_at)
    return sum(1 for m in month_awards if month_key(m) > opened)
