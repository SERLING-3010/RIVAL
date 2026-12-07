"""Arreglos de la revisión final del partido en vivo (Sprint 39)."""

from datetime import timedelta

import pytest

from app.domain.errors import ConflictError
from app.domain.live_rules import LiveMode
from app.domain.roles import UserRole
from app.persistence.models_audit import AuditEvent
from app.persistence.models_league_matches import RefereeAssignment
from app.persistence.models_live import MatchLiveGoal
from app.services import contract_service, live_goal_service, live_queries, live_service, referee_service
from tests.services.test_live_integration import early  # noqa: F401  (fixture: 20 min antes de la hora pactada)
from tests.services.test_live_service import s  # noqa: F401  (fixture: en la hora pactada)
from tests.services.test_team_service import new_user


def _count(ctx, action):
    return ctx.db.query(AuditEvent).filter(AuditEvent.action == action).count()


def test_referee_fixes_result_after_early_live_end(ctx, early, clock):
    referee = new_user(ctx, "arbitro@r.test", UserRole.REFEREE)
    ctx.db.add(RefereeAssignment(contract_id=early["contract_id"], referee_id=referee.id, status="ACCEPTED",
                                 assigned_by=early["host_owner"].id, assigned_at=clock.now()))
    ctx.db.flush()
    live_service.start(ctx, referee, early["contract_id"], None)
    clock.advance(timedelta(minutes=10))
    live_service.end(ctx, referee, early["contract_id"])
    assert referee_service.report_result(ctx, referee, early["contract_id"], 2, 0).status == "CONFIRMED"


def test_contract_cannot_change_once_live(ctx, early):
    live_service.start(ctx, early["host_owner"], early["contract_id"], None)
    with pytest.raises(ConflictError) as cancel:
        contract_service.cancel(ctx, early["host_owner"], early["contract_id"], "Ya no jugamos")
    assert cancel.value.code == "MATCH_ALREADY_STARTED"


def test_goal_retry_with_same_ref_is_not_duplicated(ctx, s):
    live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    first = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None, client_ref="r-1")
    again = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None, client_ref="r-1")
    assert again.id == first.id
    assert ctx.db.query(MatchLiveGoal).count() == 1
    assert _count(ctx, "LIVE_GOAL_ADDED") == 1


def test_phase_retry_is_success(ctx, s):
    host, cid = s["host_owner"], s["contract_id"]
    live_service.start(ctx, host, cid, None)
    live_service.half_time(ctx, host, cid)
    assert live_service.half_time(ctx, host, cid).first_half_end is not None  # reintento: ya está en entretiempo
    live_service.end(ctx, host, cid)
    assert live_service.end(ctx, host, cid).ended_at is not None  # reintento: ya terminó
    assert (_count(ctx, "LIVE_HALF_TIME"), _count(ctx, "LIVE_ENDED")) == (1, 1)


def test_auto_end_audited_once(ctx, s, clock):
    live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    clock.advance(timedelta(hours=5))
    live_queries.view(ctx, s["host_owner"], s["contract_id"])
    live_queries.view(ctx, s["guest_owner"], s["contract_id"])
    assert _count(ctx, "LIVE_AUTO_ENDED") == 1


def test_free_second_half_continues_the_minute(ctx, s, clock):
    host, cid = s["host_owner"], s["contract_id"]
    live_service.start(ctx, host, cid, LiveMode.FREE)
    clock.advance(timedelta(minutes=20, seconds=30))
    live_service.half_time(ctx, host, cid)
    clock.advance(timedelta(minutes=5))
    live_service.second_half(ctx, host, cid)
    clock.advance(timedelta(minutes=3))
    goal = live_goal_service.add(ctx, host, cid, s["host"].id, None, None)
    assert (goal.period, goal.minute, goal.added) == (2, 24, 0)  # sigue desde el minuto 20 del primer tiempo
