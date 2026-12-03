"""DT libres de una ciudad (Sprint 37): quienes tienen el rol de DT, dirigen ese deporte y no dirigen
ningún equipo. Se muestran con su carta de DT (media, nivel y estilo) y su barrio, nunca su ubicación."""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain.roles import TeamRole, UserRole
from app.domain.text_keys import search_key
from app.persistence.models_identity import UserAccount, UserRoleRow, UserSport
from app.persistence.models_teams import Team, TeamMembership
from app.services import coach_card_service
from app.services.context import ServiceContext

MAX_RESULTS = 30


@dataclass(frozen=True)
class FreeCoachView:
    user_id: int
    display_name: str
    neighborhood: str
    city: str
    media: int
    tier: str
    formation: str | None
    style: str | None
    matches: int


def free_coaches(ctx: ServiceContext, actor: UserAccount, sport_code: str, city: str) -> list[FreeCoachView]:
    coaching = select(TeamMembership.user_id).join(Team, Team.id == TeamMembership.team_id).where(
        TeamMembership.role == TeamRole.COACH, Team.status == "ACTIVE")
    users = ctx.db.scalars(
        select(UserAccount)
        .join(UserRoleRow, UserRoleRow.user_id == UserAccount.id)
        .join(UserSport, UserSport.user_id == UserAccount.id)
        .where(UserRoleRow.role == UserRole.COACH, UserSport.sport_code == sport_code,
               UserAccount.city_key == search_key(city), UserAccount.deleted_at.is_(None),
               UserAccount.id != actor.id, UserAccount.id.not_in(coaching))
        .order_by(UserAccount.id).limit(MAX_RESULTS)
    ).unique()
    views = []
    for u in users:
        card = coach_card_service.card(ctx, u.id)
        views.append(FreeCoachView(u.id, u.display_name, u.neighborhood, u.city, card.media, card.tier,
                                   card.formation, card.style, card.matches))
    return sorted(views, key=lambda v: (-v.media, v.display_name))
