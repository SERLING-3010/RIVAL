"""La carta que el jugador muestra (Sprint 36): en su ficha y en la plantilla, manteniéndola presionada.

Puede mostrar su carta básica actual, una especial, una de hazaña o una de evento, siempre que sea suya.
Si deja de tenerla (por ejemplo, la básica cambió con la media), se vuelve a mostrar su mejor carta.
"""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain import card_rules, elite99, feat_cards, legends, prodigies, special_cards
from app.domain.errors import DomainError
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard
from app.persistence.models_identity import UserAccount
from app.services import attribute_service, event_card_service, legend_history, prodigy_karma_service
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.event_card_service import EventCardView

KINDS = ("TIER", "FEAT", "EVENT", "LEGEND", "PRODIGY", "C99")


@dataclass(frozen=True)
class ShowcaseView:
    kind: str  # TIER, FEAT, LEGEND, PRODIGY, C99 o EVENT
    ref: str  # código del nivel o de la hazaña, o id de la carta de evento
    event: EventCardView | None = None
    karma: str | None = None  # solo PRODIGY: lado actual del dueño (HEROE o VILLANO), el color de la carta


def _owns(ctx: ServiceContext, user: UserAccount, kind: str, ref: str) -> EventCard | bool:
    if kind == "TIER":
        basic = card_rules.tier(attribute_service.sheet(ctx, user.id, user.position).media).name
        return ref == basic or (ref in special_cards.CODES and ctx.db.scalar(select(SpecialCard.id).where(
            SpecialCard.user_id == user.id, SpecialCard.code == ref)) is not None)
    if kind == "FEAT":
        return ref in feat_cards.BY_CODE and ctx.db.scalar(select(FeatCard.id).where(
            FeatCard.user_id == user.id, FeatCard.code == ref)) is not None
    if kind == "LEGEND":
        return ref in legends.CODES and ctx.db.scalar(select(SpecialCard.id).where(
            SpecialCard.user_id == user.id, SpecialCard.code == ref)) is not None
    if kind == "PRODIGY":
        return ref in prodigies.CODES and ctx.db.scalar(select(SpecialCard.id).where(
            SpecialCard.user_id == user.id, SpecialCard.code == ref)) is not None
    if kind == "C99":
        return ref in elite99.CODES and ctx.db.scalar(select(SpecialCard.id).where(
            SpecialCard.user_id == user.id, SpecialCard.code == ref)) is not None
    card = ctx.db.get(EventCard, int(ref)) if ref.isdigit() else None
    return card if card is not None and card.user_id == user.id else False


def choose(ctx: ServiceContext, user: UserAccount, kind: str | None, ref: str | None) -> ShowcaseView | None:
    if kind is None:
        user.showcase = None
    elif kind not in KINDS or not ref or not _owns(ctx, user, kind, ref):
        raise DomainError("CARD_NOT_OWNED", "Solo puedes mostrar una carta que ya ganaste.")
    else:
        user.showcase = f"{kind}:{ref}"
    ctx.db.flush()
    record_event(ctx, action="SHOWCASE_CHOSEN", entity="user_account", entity_id=user.id, initiated_by=user.id,
                 after={"showcase": user.showcase})
    return current(ctx, user)


def current(ctx: ServiceContext, user: UserAccount, karma: str | None = None) -> ShowcaseView | None:
    """La carta elegida, si todavía es suya; si no, None (se muestra su mejor carta). `karma`: el lado actual si
    quien llama ya lo calculó (la ficha), para no rearmar el historial."""
    if not user.showcase or ":" not in user.showcase:
        return None
    kind, ref = user.showcase.split(":", 1)
    owned = _owns(ctx, user, kind, ref)
    if not owned:
        return None
    event = event_card_service.view(owned) if isinstance(owned, EventCard) else None
    return ShowcaseView(kind, ref, event, (karma or _karma(ctx, user.id)) if kind == "PRODIGY" else None)


def _karma(ctx: ServiceContext, user_id: int) -> str:
    """Lado actual del karma: se recalcula cada vez, así el color sigue al karma de ese momento."""
    return prodigy_karma_service.for_user(ctx, user_id, legend_history.context(ctx, user_id).records).side
