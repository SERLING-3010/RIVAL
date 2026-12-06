"""Registro de un partido confirmado y su línea de tiempo, para las láminas de leyenda.

Dominio puro: sin base de datos. El minuto de un gol sigue la convención del modo en vivo: es acumulado
(el segundo tiempo continúa la cuenta del primero) y `added` son los minutos de descuento («25+3'» es
minuto 25, descuento 3). Los eventos de la línea de tiempo van en orden cronológico.
"""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class GoalEvent:
    mine_team: bool  # gol de mi equipo
    by_me: bool  # lo hizo este jugador
    period: int  # 1 o 2
    minute: int  # minuto acumulado
    added: int  # minutos de descuento
    kind: str | None  # tipo confirmado por el rival, si lo hay
    scorer: int | None = None  # jugador asignado al gol (None si quedó «sin asignar»)


@dataclass(frozen=True)
class LegendRecord:
    contract_id: int
    played_at: datetime
    team_id: int
    opponent_id: int
    away: bool
    opponent_neighborhood: str
    same_city: bool
    goals: int
    scored: int
    conceded: int
    result: str  # W, D o L
    kinds: dict[str, int]
    stars_avg: float | None
    cup_id: int | None
    cup_round: int | None
    cup_final: bool
    cup_champion: bool  # mi equipo ganó esa copa
    as_guest: bool  # refuerzo o préstamo
    my_level_before: float | None
    opp_level_before: float | None
    my_level_after: float | None
    opp_city_top: bool  # el rival era el de mayor nivel de la ciudad
    half_minutes: int | None  # None en modo libre
    timeline: tuple[GoalEvent, ...] | None  # None si no hay en vivo válido
    half_time: tuple[int, int] | None  # (mío, del rival) al descanso
    assists: int = 0  # asistencias confirmadas por el rival
    saves: int = 0  # atajadas confirmadas por el rival
    penalties_saved: int = 0  # penales atajados confirmados por el rival
    cup_semi: bool = False  # ronda anterior a la final, en copas de 2 rondas o más


def winning_goal(r: LegendRecord) -> GoalEvent | None:
    """Gol de mi equipo tras el cual la ventaja ya no se empata. Solo en victorias."""
    if r.result != "W" or not r.timeline:
        return None
    mine = theirs = 0
    found: GoalEvent | None = None
    for e in r.timeline:
        was_ahead = mine > theirs
        mine, theirs = (mine + 1, theirs) if e.mine_team else (mine, theirs + 1)
        if e.mine_team and mine > theirs and not was_ahead:
            found = e
        elif mine <= theirs:
            found = None
    return found


def _my_goals(r: LegendRecord, before: Callable[[int], bool], after: Callable[[int], bool]) -> list[GoalEvent]:
    """Goles míos (by_me) que cambian la diferencia de `before` a `after`."""
    diff = 0
    out: list[GoalEvent] = []
    for e in r.timeline or ():
        new = diff + (1 if e.mine_team else -1)
        if e.by_me and e.mine_team and before(diff) and after(new):
            out.append(e)
        diff = new
    return out


def tie_breakers(r: LegendRecord) -> list[GoalEvent]:
    """Goles míos que pasan de empate a ventaja."""
    return _my_goals(r, lambda d: d == 0, lambda d: d == 1)


def equalizers(r: LegendRecord) -> list[GoalEvent]:
    """Goles míos que pasan de perder a empate."""
    return _my_goals(r, lambda d: d == -1, lambda d: d == 0)


def max_deficit(r: LegendRecord) -> int:
    """Mayor desventaja (del rival sobre mí) que hubo durante el partido."""
    mine = theirs = worst = 0
    for e in r.timeline or ():
        mine, theirs = (mine + 1, theirs) if e.mine_team else (mine, theirs + 1)
        worst = max(worst, theirs - mine)
    return worst


def tight_clean_second_half(r: LegendRecord) -> bool:
    """Victoria por un gol sin goles del rival en el segundo tiempo (con descanso marcado en vivo)."""
    rival_late = any(not e.mine_team and e.period == 2 for e in r.timeline or ())
    return r.half_time is not None and r.result == "W" and r.scored - r.conceded == 1 and not rival_late


def in_stoppage(e: GoalEvent, r: LegendRecord) -> bool:
    """El gol fue en el descuento del segundo tiempo."""
    return r.half_minutes is not None and e.period == 2 and e.added > 0


def in_last(e: GoalEvent, r: LegendRecord, n: int) -> bool:
    """El gol fue en los últimos `n` minutos del segundo tiempo (o en su descuento)."""
    if r.half_minutes is None or e.period != 2:
        return False
    return e.added > 0 or e.minute > 2 * r.half_minutes - n
