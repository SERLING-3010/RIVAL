"""Anotaciones del partido (cartas de 99): asistencias, atajadas y penales atajados.

El arquero del partido es único. Las asistencias de un jugador no pueden superar los goles
del equipo menos sus propios goles, y su suma no puede superar el marcador del equipo.
"""

from dataclasses import dataclass

from app.domain.errors import DomainError

STATS = ("ASSIST", "SAVE", "PENALTY_SAVED")
MAX_SAVES = 60
MAX_PENALTIES_SAVED = 10


@dataclass(frozen=True)
class PlayerStats:
    assists: int = 0
    saves: int = 0
    penalties_saved: int = 0
    goalkeeper: bool = False


def _amounts(item: PlayerStats) -> tuple[int, int, int]:
    return item.assists, item.saves, item.penalties_saved


def validate_stats(goals: dict[int, int], team_score: int, stats: dict[int, PlayerStats]) -> None:
    for user_id, item in stats.items():
        if user_id not in goals:
            raise DomainError("STATS_PLAYER_NOT_IN_LINEUP", "Ese jugador no está en la planilla del partido.")
        if min(_amounts(item)) < 0 or item.saves > MAX_SAVES or item.penalties_saved > MAX_PENALTIES_SAVED:
            raise DomainError(
                "SAVES_OUT_OF_RANGE",
                f"Las cifras deben ser positivas: hasta {MAX_SAVES} atajadas y {MAX_PENALTIES_SAVED} penales atajados.",
            )
        if (item.saves or item.penalties_saved) and not item.goalkeeper:
            raise DomainError("SAVES_NOT_GOALKEEPER", "Solo el arquero del partido puede tener atajadas.")
        if item.assists > max(team_score - goals[user_id], 0):
            raise DomainError("ASSISTS_EXCEED_GOALS", "Un jugador no puede tener más asistencias que goles de sus compañeros.")
    if sum(1 for item in stats.values() if item.goalkeeper) > 1:
        raise DomainError("TWO_GOALKEEPERS", "Solo puede haber un arquero por equipo en el partido.")
    if sum(item.assists for item in stats.values()) > team_score:
        raise DomainError("ASSISTS_EXCEED_GOALS", "Las asistencias no pueden superar los goles del equipo.")


def claims_of(stats: dict[int, PlayerStats]) -> list[tuple[int, str, int]]:
    rows: list[tuple[int, str, int]] = []
    for user_id in sorted(stats):
        for stat, amount in zip(STATS, _amounts(stats[user_id])):
            if amount > 0:
                rows.append((user_id, stat, amount))
    return rows
