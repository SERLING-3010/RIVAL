"""Refuerzos (Sprint 32, decisión del dueño 29/11/2026).

Un agente libre (jugador sin equipo) puede jugar partidos con distintos equipos de la app para seguir
progresando su ficha sin depender de uno solo. El equipo lo invita a un partido y él acepta: queda
habilitado para la convocatoria y la planilla de ese partido, sin unirse al equipo. Los partidos tienen
que ser de la app y con resultado confirmado por el rival, como siempre.
Quien ya tiene equipo juega con otros por préstamo (Sprint 13), que pide la aceptación de su equipo.
"""

from enum import StrEnum

from app.domain.errors import ConflictError, DomainError

MAX_GUESTS_PER_TEAM = 3  # [SUPUESTO] por partido, para que el equipo siga siendo el equipo


class GuestStatus(StrEnum):
    INVITED = "INVITED"
    ACTIVE = "ACTIVE"
    DECLINED = "DECLINED"
    CANCELLED = "CANCELLED"


OPEN_GUESTS = (GuestStatus.INVITED.value, GuestStatus.ACTIVE.value)


def check_free_agent(is_player: bool, has_team: bool, plays_sport: bool) -> None:
    if not is_player:
        raise DomainError("GUEST_NOT_PLAYER", "Solo se invita como refuerzo a un jugador.")
    if has_team:
        raise DomainError("GUEST_HAS_TEAM", "Ese jugador ya tiene equipo: pídelo prestado a su equipo.")
    if not plays_sport:
        raise DomainError("GUEST_OTHER_SPORT", "Ese jugador no juega este deporte.")


def check_room(open_for_team: int) -> None:
    if open_for_team >= MAX_GUESTS_PER_TEAM:
        raise ConflictError("GUESTS_FULL", f"Un equipo puede tener hasta {MAX_GUESTS_PER_TEAM} refuerzos por partido.")


def check_open(status: str) -> None:
    if status not in OPEN_GUESTS:
        raise ConflictError("GUEST_CLOSED", "Esta invitación ya está cerrada.")
