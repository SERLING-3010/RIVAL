"""Concurrencia del partido en vivo (Sprint 39): solo corre contra PostgreSQL (RIVAL_TEST_DATABASE_URL)."""

from datetime import timedelta

import pytest
from sqlalchemy import func, select

from app.persistence.models_audit import AuditEvent
from app.persistence.models_identity import UserAccount
from app.persistence.models_live import MatchLive, MatchLiveGoal
from app.services import audit_service, contract_service, live_goal_service, live_queries, live_service
from tests.conftest import TEST_DATABASE_URL
from tests.services.contract_helpers import matched_scene
from tests.services.test_concurrency_pg import factory, make_ctx, race  # noqa: F401  (fixture reutilizada)

pytestmark = pytest.mark.skipif(TEST_DATABASE_URL.startswith("sqlite"), reason="requiere PostgreSQL")


def _signed(factory, clock):  # noqa: F811
    with factory() as session:
        ctx = make_ctx(session, clock)
        s = matched_scene(ctx)
        for owner in (s["host_owner"], s["guest_owner"]):
            contract_service.sign(ctx, owner, s["contract_id"], version=1)
        session.commit()
        ids = {"host": s["host_owner"].id, "guest": s["guest_owner"].id, "contract": s["contract_id"],
               "host_team": s["host"].id, "guest_team": s["guest"].id}
    clock.advance(timedelta(hours=30))
    return ids


def test_double_start_leaves_one_row(factory, clock):  # noqa: F811
    ids = _signed(factory, clock)
    start = [lambda ctx, u=u: live_service.start(ctx, ctx.db.get(UserAccount, ids[u]), ids["contract"], None)
             for u in ("host", "guest")]
    assert race(factory, clock, start) == ["OK", "OK"]  # el segundo recibe el mismo partido
    with factory() as session:
        assert session.scalar(select(func.count()).select_from(MatchLive)) == 1
        started = session.scalar(select(func.count()).select_from(AuditEvent).where(AuditEvent.action == "LIVE_STARTED"))
        assert started == 1
        assert audit_service.verify_chain(session) is True


def test_scorekeeper_scores_twice_at_once(factory, clock):  # noqa: F811
    ids = _signed(factory, clock)
    with factory() as session:
        ctx = make_ctx(session, clock)
        live_service.start(ctx, ctx.db.get(UserAccount, ids["host"]), ids["contract"], None)
        session.commit()
    score = [lambda ctx, t=t: live_goal_service.add(ctx, ctx.db.get(UserAccount, ids["host"]), ids["contract"],
                                                    ids[t], None, None)
             for t in ("host_team", "guest_team")]
    assert race(factory, clock, score) == ["OK", "OK"]
    with factory() as session:
        assert session.scalar(select(func.count()).select_from(MatchLiveGoal)) == 2
        assert audit_service.verify_chain(session) is True


def test_auto_end_by_two_viewers_audited_once(factory, clock):  # noqa: F811
    ids = _signed(factory, clock)
    with factory() as session:
        ctx = make_ctx(session, clock)
        live_service.start(ctx, ctx.db.get(UserAccount, ids["host"]), ids["contract"], None)
        session.commit()
    clock.advance(timedelta(hours=5))
    look = [lambda ctx, u=u: live_queries.view(ctx, ctx.db.get(UserAccount, ids[u]), ids["contract"])
            for u in ("host", "guest")]
    assert race(factory, clock, look) == ["OK", "OK"]
    with factory() as session:
        closed = session.scalar(select(func.count()).select_from(AuditEvent).where(AuditEvent.action == "LIVE_AUTO_ENDED"))
        assert closed == 1
        assert audit_service.verify_chain(session) is True
