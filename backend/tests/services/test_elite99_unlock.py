from datetime import timedelta

from sqlalchemy import select

from app.domain.roles import UserRole
from app.persistence.models_audit import AuditEvent
from app.services import auth_service, elite99_unlock
from tests.conftest import register_input

ACTION = "ELITE99_UNLOCKED"


def events(ctx) -> list[AuditEvent]:
    return list(ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == ACTION)))


def player(ctx) -> int:
    return auth_service.register_user(ctx, register_input(role=UserRole.PLAYER)).id


def test_unlocks_once_at_90(ctx, clock):
    uid = player(ctx)
    assert elite99_unlock.unlock(ctx, uid, 89) is None
    assert elite99_unlock.unlock(ctx, uid, 90) == clock.now()


def test_date_never_moves(ctx, clock):
    uid = player(ctx)
    first = elite99_unlock.unlock(ctx, uid, 90)
    clock.advance(timedelta(days=3))
    assert elite99_unlock.unlock(ctx, uid, 95) == first


def test_stays_open_when_media_drops(ctx):
    uid = player(ctx)
    first = elite99_unlock.unlock(ctx, uid, 91)
    assert first is not None
    assert elite99_unlock.unlock(ctx, uid, 70) == first


def test_single_audit_event(ctx):
    uid = player(ctx)
    elite99_unlock.unlock(ctx, uid, 92)
    elite99_unlock.unlock(ctx, uid, 92)
    found = events(ctx)
    assert len(found) == 1
    assert found[0].after_json is not None and '"media"' in found[0].after_json


def test_below_90_writes_nothing(ctx):
    uid = player(ctx)
    assert elite99_unlock.unlock(ctx, uid, 89) is None
    assert events(ctx) == []
