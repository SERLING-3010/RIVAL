"""Concurrencia del DT invitado (Sprint 37): solo corre contra PostgreSQL (RIVAL_TEST_DATABASE_URL)."""

import pytest
from sqlalchemy import func, select

from app.domain.roles import UserRole
from app.persistence.models_guests import MatchCoachGuest
from app.persistence.models_identity import UserAccount
from app.services import audit_service, coach_guest_service
from tests.conftest import TEST_DATABASE_URL
from tests.services.contract_helpers import matched_scene
from tests.services.test_concurrency_pg import factory, make_ctx, race  # noqa: F401  (fixture reutilizada)
from tests.services.test_team_service import new_user

pytestmark = pytest.mark.skipif(TEST_DATABASE_URL.startswith("sqlite"), reason="requiere PostgreSQL")


def test_both_teams_invite_the_same_coach_at_once_only_one_wins(factory, clock):  # noqa: F811
    with factory() as session:
        ctx = make_ctx(session, clock)
        s = matched_scene(ctx)
        coach = new_user(ctx, "dtlibre@r.test", role=UserRole.COACH)
        session.commit()
        ids = (s["host_owner"].id, s["guest_owner"].id, s["contract_id"], coach.id)
    invite = [lambda ctx, u=u: coach_guest_service.invite(ctx, ctx.db.get(UserAccount, u), ids[2], ids[3])
              for u in ids[:2]]
    assert sorted(race(factory, clock, invite)) == ["COACH_GUEST_ALREADY_OPEN", "OK"]
    with factory() as session:
        assert session.scalar(select(func.count()).select_from(MatchCoachGuest)) == 1
        assert audit_service.verify_chain(session) is True
