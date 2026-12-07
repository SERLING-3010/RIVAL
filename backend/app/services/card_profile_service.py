"""Crear la ficha (Sprint 32): datos del jugador y del DT para su lámina. Quedan en la auditoría."""

from dataclasses import dataclass

from app.domain import card_profile_rules as rules
from app.domain.errors import DomainError
from app.domain.roles import UserRole
from app.persistence.models_identity import UserAccount
from app.services.audit_service import record_event
from app.services.context import ServiceContext


@dataclass(frozen=True)
class CardProfileInput:
    position: str | None = None  # ARQ, DEF, MED o DEL
    foot: str | None = None
    nickname: str | None = None
    formation: str | None = None
    style: str | None = None
    name_choice: str = "FULL"  # Sprint 35: FULL o NICKNAME


def save(ctx: ServiceContext, user: UserAccount, data: CardProfileInput) -> UserAccount:
    roles = {r.role for r in user.roles}
    before = {"position": user.position, "foot": user.preferred_foot, "formation": user.coach_formation}
    if UserRole.PLAYER.value in roles:
        if data.position is None or data.foot is None:
            raise DomainError("CARD_PROFILE_INCOMPLETE", "Elige tu posición y tu pie hábil.")
        user.position = rules.position_label(data.position)
        user.preferred_foot = rules.check_foot(data.foot)
        user.card_nickname = rules.clean_nickname(data.nickname)
        user.card_name_choice = rules.check_name_choice(data.name_choice, user.card_nickname)
    if UserRole.COACH.value in roles:
        if data.formation is None or data.style is None:
            raise DomainError("CARD_PROFILE_INCOMPLETE", "Elige tu formación preferida y tu estilo de juego.")
        user.coach_formation = rules.check_formation(data.formation)
        user.coach_style = rules.check_style(data.style)
    ctx.db.flush()
    record_event(ctx, action="CARD_PROFILE_SAVED", entity="user_account", entity_id=user.id, initiated_by=user.id,
                 before=before, after={"position": user.position, "foot": user.preferred_foot,
                                       "formation": user.coach_formation})
    return user
