"""Concurrencia real (PostgreSQL): dos primeras lecturas a media 92 dejan una fecha y un evento."""

import pytest
from sqlalchemy import select

from app.persistence.models_audit import AuditEvent
from app.persistence.models_identity import UserAccount
from app.services import audit_service, elite99_unlock
from app.services.elite99_unlock import UNLOCKED
from tests.conftest import TEST_DATABASE_URL
from tests.services.test_concurrency_pg import factory, make_ctx, race  # noqa: F401
from tests.services.test_team_service import new_user

pytestmark = pytest.mark.skipif(TEST_DATABASE_URL.startswith("sqlite"), reason="requiere PostgreSQL")


def test_two_first_reads_at_92_store_one_date_and_one_event(factory, clock):  # noqa: F811
    with factory() as session:
        uid = new_user(make_ctx(session, clock), "estrella@r.test").id
        session.commit()
    seen: list[object] = []

    def read(ctx):
        seen.append(elite99_unlock.unlock(ctx, uid, 92))

    assert race(factory, clock, [read, read]) == ["OK", "OK"]
    with factory() as session:
        stored = session.get(UserAccount, uid).elite99_unlocked_at
        events = list(session.scalars(select(AuditEvent).where(AuditEvent.action == UNLOCKED)))
        assert stored is not None and seen == [stored, stored]
        assert len(events) == 1
        assert audit_service.verify_chain(session) is True
