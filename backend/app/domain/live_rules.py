"""Reglas del partido en vivo con planillero (Sprint 39).

El planillero marca el inicio, el entretiempo y el final reales; cada gol guarda su minuto. Los valores
de la ventana, la gracia del visitante y el cierre automático son decisiones del diseño (30/11/2026).
"""

from datetime import datetime, timedelta
from enum import StrEnum

from app.domain.errors import DomainError

START_EARLY = timedelta(minutes=30)  # se puede iniciar 30 min antes de la hora pactada
START_LATE = timedelta(hours=3)  # y hasta 3 h después
GUEST_GRACE = timedelta(minutes=15)  # si el local no inicia, el visitante puede a los 15 min
AUTO_END = timedelta(hours=4)  # si nadie termina, se cierra solo a las 4 h del inicio
SMALL_SIDE = 7  # hasta 7 por lado, tiempos de 25 min por omisión


class LiveMode(StrEnum):
    HALVES_45 = "HALVES_45"
    HALVES_25 = "HALVES_25"
    FREE = "FREE"


class LivePhase(StrEnum):
    FIRST_HALF = "FIRST_HALF"
    HALF_TIME = "HALF_TIME"
    SECOND_HALF = "SECOND_HALF"
    ENDED = "ENDED"


def half_minutes(mode: LiveMode) -> int | None:
    return {LiveMode.HALVES_45: 45, LiveMode.HALVES_25: 25}.get(mode)


def default_mode(players_per_side: int | None) -> LiveMode:
    if players_per_side is not None and players_per_side <= SMALL_SIDE:
        return LiveMode.HALVES_25
    return LiveMode.HALVES_45


def check_start_window(kickoff: datetime, now: datetime) -> None:
    if not kickoff - START_EARLY <= now <= kickoff + START_LATE:
        raise DomainError("LIVE_OUT_OF_WINDOW",
                          "El partido en vivo se inicia desde 30 minutos antes hasta 3 horas después de la hora pactada.")


def can_guest_start(kickoff: datetime, now: datetime) -> bool:
    return now >= kickoff + GUEST_GRACE


def goal_minute(period_start: datetime, at: datetime, half: int | None, offset: int) -> tuple[int, int]:
    """(minuto, descuento). El minuto cuenta desde 1; pasado el tiempo reglamentario, queda fijo y crece el descuento."""
    minute = int((at - period_start).total_seconds() // 60) + 1
    if half is None or minute <= half:
        return offset + minute, 0
    return offset + half, minute - half


def durations(first_start: datetime, first_end: datetime | None, second_start: datetime | None,
              ended: datetime) -> tuple[int | None, int | None, int]:
    """Segundos del primer tiempo, del segundo y del total (entretiempo incluido)."""
    total = int((ended - first_start).total_seconds())
    if first_end is None or second_start is None:
        return None, None, total
    return int((first_end - first_start).total_seconds()), int((ended - second_start).total_seconds()), total


def auto_end_due(started: datetime, now: datetime) -> bool:
    return now >= started + AUTO_END
