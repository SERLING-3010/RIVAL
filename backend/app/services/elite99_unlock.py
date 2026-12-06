"""Apertura de la familia 99: guarda, una sola vez, cuándo la carta del jugador llegó a media 90."""

from datetime import datetime

from sqlalchemy import select, update

from app.domain.elite99_rules import ELITE99_MIN_MEDIA
from app.persistence.models_audit import AuditHead
from app.persistence.models_identity import UserAccount
from app.services.audit_service import record_event
from app.services.context import ServiceContext

UNLOCKED = "ELITE99_UNLOCKED"


def _stored(ctx: ServiceContext, user_id: int) -> datetime | None:
    return ctx.db.scalar(select(UserAccount.elite99_unlocked_at).where(UserAccount.id == user_id))


def unlock(ctx: ServiceContext, user_id: int, card_media: int) -> datetime | None:
    """Devuelve la fecha de apertura, o None si nunca llegó a 90. La fecha no se mueve ni se pierde.

    La fuente es el valor devuelto: el objeto UserAccount cargado puede seguir con None.
    """
    stored = _stored(ctx, user_id)
    if stored is not None or card_media < ELITE99_MIN_MEDIA:
        return stored
    ctx.db.get(AuditHead, 1, with_for_update=True)  # mismo orden de bloqueos que el resto: cadena y luego fila
    now = ctx.clock.now()
    # UPDATE condicional: de dos lecturas simultáneas solo una cambia la fila y deja el evento.
    result = ctx.db.execute(
        update(UserAccount)
        .where(UserAccount.id == user_id, UserAccount.elite99_unlocked_at.is_(None))
        .values(elite99_unlocked_at=now)
        .execution_options(synchronize_session=False)
    )
    if result.rowcount == 1:
        record_event(ctx, action=UNLOCKED, entity="user_account", entity_id=str(user_id),
                     actor_type="SYSTEM_RULE", initiated_by=user_id, after={"media": card_media})
        return now
    return _stored(ctx, user_id)  # perdió la carrera: el ganador ya confirmó su fecha
