"""El DT de cada equipo en un partido (Sprint 37), para mostrarlo en la pantalla del partido.

Después de la planilla es el que quedó guardado (`match_coach`). Antes, el DT invitado que aceptó o, si no
hay, el DT del equipo. Si el equipo no tiene DT ni DT invitado, no se muestra ninguno.
"""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain.guest_rules import GuestStatus
from app.domain.roles import TeamRole
from app.persistence.models_coach import MatchCoach
from app.persistence.models_guests import MatchCoachGuest
from app.persistence.models_identity import UserAccount
from app.persistence.models_teams import Team
from app.services.context import ServiceContext


@dataclass(frozen=True)
class CoachOfDayView:
    side: str  # HOST o GUEST
    user_id: int
    display_name: str
    guest: bool  # DT invitado para este partido


def _coach_id(ctx: ServiceContext, contract_id: int, team: Team) -> int | None:
    recorded = ctx.db.scalar(select(MatchCoach.coach_id).where(
        MatchCoach.contract_id == contract_id, MatchCoach.team_id == team.id))
    if recorded is not None:
        return recorded
    invited = ctx.db.scalar(select(MatchCoachGuest.coach_id).where(
        MatchCoachGuest.contract_id == contract_id, MatchCoachGuest.team_id == team.id,
        MatchCoachGuest.status == GuestStatus.ACTIVE.value))
    return invited or next((m.user_id for m in team.memberships if m.role == TeamRole.COACH), None)


def coaches(ctx: ServiceContext, contract_id: int, teams: dict[str, Team]) -> list[CoachOfDayView]:
    views = []
    for side, team in teams.items():
        coach_id = _coach_id(ctx, contract_id, team)
        coach = ctx.db.get(UserAccount, coach_id) if coach_id is not None else None
        if coach is None:
            continue
        own = any(m.user_id == coach.id and m.role == TeamRole.COACH for m in team.memberships)
        views.append(CoachOfDayView(side, coach.id, coach.display_name, guest=not own))
    return views
