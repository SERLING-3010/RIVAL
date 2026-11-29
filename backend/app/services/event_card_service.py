"""Cartas de evento ganadas (Sprint 36): se guardan una vez por edición con la foto de la ficha en ese momento.

La foto (media, atributos y hechos) no cambia después: la carta recuerda cómo estaba el jugador cuando la
ganó. Quedan en la auditoría como EVENT_CARD_EARNED.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.persistence.models_cards import EventCard
from app.persistence.models_identity import UserAccount
from app.services import attribute_service, player_rating_service
from app.services.audit_service import record_event
from app.services.context import ServiceContext


@dataclass(frozen=True)
class EventCardView:
    id: int
    code: str
    label: str
    city: str
    media: int
    attributes: list[dict[str, object]]  # [{code, value}]
    facts: dict[str, object]  # matches, wins, goals, rating
    earned_at: datetime


def _snapshot(ctx: ServiceContext, user: UserAccount) -> tuple[int, dict[str, object]]:
    from app.services.manager_queries import stats_for  # manager_queries usa servicios que importan este

    sheet = attribute_service.sheet(ctx, user.id, user.position)
    stats = stats_for(ctx, [user.id])[user.id]
    rating, _votes = player_rating_service.summary(ctx, user.id)
    return sheet.media, {
        "attributes": [{"code": a.code, "value": a.value} for a in sheet.attributes],
        "facts": {"matches": stats.matches, "wins": stats.wins, "goals": stats.goals, "rating": rating},
    }


def award(ctx: ServiceContext, user_id: int, code: str, period_key: str, label: str) -> bool:
    """Otorga la edición si aún no la tiene. Devuelve True si es nueva."""
    if ctx.db.scalar(select(EventCard.id).where(EventCard.user_id == user_id, EventCard.code == code,
                                                EventCard.period_key == period_key)) is not None:
        return False
    user = ctx.db.get(UserAccount, user_id)
    if user is None or user.deleted_at is not None:
        return False
    media, snapshot = _snapshot(ctx, user)
    try:
        with ctx.db.begin_nested():  # otro cálculo simultáneo pudo otorgarla primero
            card = EventCard(user_id=user_id, code=code, period_key=period_key, label=label[:80],
                             city=user.city, media=media, snapshot=snapshot, earned_at=ctx.clock.now())
            ctx.db.add(card)
            ctx.db.flush()
            record_event(ctx, action="EVENT_CARD_EARNED", entity="user_account", entity_id=user_id,
                         initiated_by=None, actor_type="SYSTEM_RULE",
                         after={"code": code, "period": period_key})
    except IntegrityError:
        return False
    return True


def view(c: EventCard) -> EventCardView:
    attributes = c.snapshot.get("attributes", [])
    facts = c.snapshot.get("facts", {})
    return EventCardView(c.id, c.code, c.label, c.city, c.media,
                         list(attributes) if isinstance(attributes, list) else [],
                         dict(facts) if isinstance(facts, dict) else {}, c.earned_at)


def owned(ctx: ServiceContext, user_id: int) -> list[EventCardView]:
    rows = ctx.db.scalars(select(EventCard).where(EventCard.user_id == user_id)
                          .order_by(EventCard.earned_at.desc(), EventCard.id.desc()))
    return [view(c) for c in rows]
