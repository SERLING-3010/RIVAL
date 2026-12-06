"""Apertura de la familia 99: guarda, una sola vez, cuándo la carta del jugador llegó a media 90."""

from datetime import datetime

from sqlalchemy import select, update

from app.domain.elite99_rules import ELITE99_MIN_MEDIA
from app.persistence.models_identity import UserAccount
from app.services.audit_service import record_event
from app.services.context import ServiceContext


def unlock(ctx: ServiceContext, user_id: int, card_media: int) -> datetime | None:
    """Devuelve la fecha de apertura, o None si nunca llegó a 90. La fecha no se mueve ni se pierde."""
    if card_media >= ELITE99_MIN_MEDIA:
        # UPDATE condicional: de dos lecturas simultáneas solo una cambia la fila y deja el evento.
        result = ctx.db.execute(
            update(UserAccount)
            .where(UserAccount.id == user_id, UserAccount.elite99_unlocked_at.is_(None))
            .values(elite99_unlocked_at=ctx.clock.now())
            .execution_options(synchronize_session=False)
        )
        if result.rowcount == 1:
            record_event(ctx, action="ELITE99_UNLOCKED", entity="user_account", entity_id=str(user_id),
                         actor_type="SYSTEM_RULE", initiated_by=user_id, after={"media": card_media})
    ctx.db.expire_all()
    return ctx.db.scalar(select(UserAccount.elite99_unlocked_at).where(UserAccount.id == user_id))
