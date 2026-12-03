from datetime import timedelta

import pytest

from app.domain.errors import ConflictError, DomainError, PermissionDeniedError
from app.domain.live_rules import LiveMode, durations
from app.domain.roles import UserRole
from app.persistence.models_audit import AuditEvent
from app.persistence.models_guests import MatchGuest
from app.persistence.models_league_matches import RefereeAssignment
from app.services import live_goal_service, live_queries, live_service
from tests.services.test_live_service import s  # noqa: F401  (fixture: partido firmado en la hora pactada)
from tests.services.test_team_service import new_user


def _start(ctx, s, mode=LiveMode.HALVES_25):
    return live_service.start(ctx, s["host_owner"], s["contract_id"], mode)


def test_scorekeeper_scores_both_teams(ctx, s, clock):
    _start(ctx, s)
    clock.advance(timedelta(minutes=10))
    goal = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, s["host_owner"].id, None)
    assert (goal.period, goal.minute, goal.added) == (1, 11, 0)
    live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["guest"].id, s["guest_owner"].id, None)
    with pytest.raises(PermissionDeniedError) as other:
        live_goal_service.add(ctx, s["guest_owner"], s["contract_id"], s["guest"].id, None, None)
    assert other.value.code == "LIVE_NOT_CONTROLLER"  # solo el planillero anota
    view = live_queries.view(ctx, s["host_owner"], s["contract_id"])
    assert (view.host_score, view.guest_score) == (1, 1)


def test_referee_scores_both(ctx, s):
    referee = new_user(ctx, "arbitro@r.test", UserRole.REFEREE)
    ctx.db.add(RefereeAssignment(contract_id=s["contract_id"], referee_id=referee.id, status="ACCEPTED",
                                 assigned_by=s["host_owner"].id, assigned_at=ctx.clock.now()))
    ctx.db.flush()
    live_service.start(ctx, referee, s["contract_id"], None)
    for team in (s["host"], s["guest"]):
        live_goal_service.add(ctx, referee, s["contract_id"], team.id, None, None)
    view = live_queries.view(ctx, referee, s["contract_id"])
    assert (view.host_score, view.guest_score, view.can_control) == (1, 1, True)


def test_goal_during_break_uses_first_half_end(ctx, s, clock):
    _start(ctx, s)
    clock.advance(timedelta(minutes=27))
    live_service.half_time(ctx, s["host_owner"], s["contract_id"])
    clock.advance(timedelta(minutes=3))
    goal = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["guest"].id, None, None)
    assert (goal.period, goal.minute, goal.added) == (1, 25, 3)  # 27:00 es el minuto 28: 25+3


def test_goal_after_end_rejected(ctx, s):
    _start(ctx, s)
    live_service.end(ctx, s["host_owner"], s["contract_id"])
    with pytest.raises(ConflictError) as ended:
        live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None)
    assert ended.value.code == "LIVE_ALREADY_ENDED"


def test_goal_before_start(ctx, s):
    with pytest.raises(ConflictError) as early:
        live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None)
    assert early.value.code == "LIVE_NOT_STARTED"


def test_scorer_must_be_eligible(ctx, s):
    _start(ctx, s)
    with pytest.raises(DomainError) as outsider:
        live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, s["guest_owner"].id, None)
    assert outsider.value.code == "LIVE_SCORER_NOT_IN_TEAM"
    reinforcement = new_user(ctx, "refuerzo@r.test")
    ctx.db.add(MatchGuest(contract_id=s["contract_id"], team_id=s["host"].id, user_id=reinforcement.id,
                          status="ACTIVE", invited_by=s["host_owner"].id, invited_at=ctx.clock.now()))
    ctx.db.flush()
    live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, reinforcement.id, "CABEZA")
    live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None)
    with pytest.raises(DomainError) as kind:
        live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, "DE_RABONA")
    assert kind.value.code == "LIVE_BAD_KIND"


def test_remove(ctx, s):
    _start(ctx, s)
    goal = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None)
    with pytest.raises(PermissionDeniedError) as guest:
        live_goal_service.remove(ctx, s["guest_owner"], goal.id)
    assert guest.value.code == "LIVE_NOT_CONTROLLER"
    assert live_goal_service.remove(ctx, s["host_owner"], goal.id).removed_at is not None
    assert live_queries.view(ctx, s["host_owner"], s["contract_id"]).host_score == 0
    second = live_goal_service.add(ctx, s["host_owner"], s["contract_id"], s["host"].id, None, None)
    live_service.end(ctx, s["host_owner"], s["contract_id"])
    with pytest.raises(ConflictError) as ended:
        live_goal_service.remove(ctx, s["host_owner"], second.id)
    assert ended.value.code == "LIVE_ALREADY_ENDED"
    actions = [e.action for e in ctx.db.query(AuditEvent).filter(AuditEvent.action.like("LIVE_GOAL_%"))]
    assert actions == ["LIVE_GOAL_ADDED", "LIVE_GOAL_REMOVED", "LIVE_GOAL_ADDED"]


def test_view_flags(ctx, s, clock):
    assert live_queries.view(ctx, s["host_owner"], s["contract_id"]) is None
    _start(ctx, s)
    host_view = live_queries.view(ctx, s["host_owner"], s["contract_id"])
    assert (host_view.can_control, host_view.can_score_for) == (True, [s["host"].id, s["guest"].id])
    assert host_view.server_now == clock.now()
    assert host_view.started_by_name == s["host_owner"].display_name
    player = new_user(ctx, "jugador@r.test")
    s["guest"].memberships.append(type(s["guest"].memberships[0])(user_id=player.id, role="PLAYER",
                                                                  joined_at=clock.now()))
    ctx.db.flush()
    player_view = live_queries.view(ctx, player, s["contract_id"])
    assert (player_view.can_control, player_view.can_score_for) == (False, [])


def test_view_durations(ctx, s, clock):
    live = _start(ctx, s)
    clock.advance(timedelta(minutes=26))
    live_service.half_time(ctx, s["host_owner"], s["contract_id"])
    clock.advance(timedelta(minutes=5))
    live_service.second_half(ctx, s["host_owner"], s["contract_id"])
    clock.advance(timedelta(minutes=27))
    live_service.end(ctx, s["host_owner"], s["contract_id"])
    view = live_queries.view(ctx, s["host_owner"], s["contract_id"])
    expected = durations(live.first_half_start, live.first_half_end, live.second_half_start, live.ended_at)
    assert (view.first_seconds, view.second_seconds, view.total_seconds) == expected == (1560, 1620, 3480)
    assert view.phase == "ENDED"
