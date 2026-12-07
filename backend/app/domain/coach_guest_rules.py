"""DT invitado (Sprint 37, decisión del dueño 29/11/2026).

Un equipo trae a un DT libre (rol DT y sin equipo que dirija) para un partido, igual que un refuerzo.
Solo lo invita el administrador del equipo: si el equipo tiene DT, es su DT quien cede ese partido; si no
tiene, el capitán. El DT invitado tiene que aceptar antes del partido. Con la invitación aceptada, la
planilla lo guarda como DT de ese partido y el partido cuenta para su carta de DT.
Reusa los estados de los refuerzos (`guest_rules.GuestStatus`).
"""

from app.domain.errors import DomainError


def check_free_coach(is_coach: bool, coaches_a_team: bool, plays_sport: bool, in_this_match: bool) -> None:
    if not is_coach:
        raise DomainError("COACH_GUEST_NOT_COACH", "Solo se invita como DT a alguien con el rol de DT.")
    if coaches_a_team:
        raise DomainError("COACH_GUEST_HAS_TEAM", "Ese DT ya dirige un equipo.")
    if not plays_sport:
        raise DomainError("COACH_GUEST_OTHER_SPORT", "Ese DT no dirige este deporte.")
    if in_this_match:
        raise DomainError("COACH_GUEST_IN_MATCH", "Ese DT es parte de uno de los equipos de este partido.")
