from datetime import timedelta

import pytest

from app.domain.errors import ConflictError, DomainError, NotFoundError, PermissionDeniedError
from app.domain.live_rules import LiveMode, default_mode
from app.domain.roles import UserRole
from app.persistence.models_audit import AuditEvent
from app.persistence.models_league_matches import RefereeAssignment
from app.persistence.models_live import MatchLive
from app.services import contract_service, live_service
from tests.services.contract_helpers import matched_scene
from tests.services.test_team_service import new_user


def _sign(ctx, scene):
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)


@pytest.fixture
def s(ctx, clock):
    scene = matched_scene(ctx)
    _sign(ctx, scene)
    clock.advance(timedelta(hours=30))  # la oferta proponía jugar 30 h después: llegamos a la hora pactada
    return scene


def _events(ctx, prefix="LIVE_"):
    return [(e.action, e.initiated_by) for e in ctx.db.query(AuditEvent).filter(AuditEvent.action.like(f"{prefix}%"))]


def test_host_starts_and_runs_halves(ctx, s, clock):
    host, cid = s["host_owner"], s["contract_id"]
    live = live_service.start(ctx, host, cid, None)
    expected = default_mode(ctx.catalog.players_per_side(s["host"].sport_code, s["host"].modality_code))
    assert live.mode == expected.value
    clock.advance(timedelta(minutes=26))
    live_service.half_time(ctx, host, cid)
    clock.advance(timedelta(minutes=5))
    live_service.second_half(ctx, host, cid)
    clock.advance(timedelta(minutes=27))
    live = live_service.end(ctx, host, cid)
    assert None not in (live.first_half_end, live.second_half_start, live.ended_at)
    assert _events(ctx) == [(a, host.id) for a in
                            ("LIVE_STARTED", "LIVE_HALF_TIME", "LIVE_SECOND_HALF", "LIVE_ENDED")]


def test_wrong_order(ctx, s):
    host, cid = s["host_owner"], s["contract_id"]
    live_service.start(ctx, host, cid, LiveMode.HALVES_25)
    with pytest.raises(ConflictError) as wrong:
        live_service.second_half(ctx, host, cid)
    assert wrong.value.code == "LIVE_WRONG_PHASE"
    live_service.end(ctx, host, cid)
    for action in (live_service.half_time, live_service.second_half, live_service.end):
        with pytest.raises(ConflictError) as ended:
            action(ctx, host, cid)
        assert ended.value.code == "LIVE_ALREADY_ENDED"


def test_free_mode_end_without_break(ctx, s):
    live_service.start(ctx, s["host_owner"], s["contract_id"], LiveMode.FREE)
    assert live_service.end(ctx, s["host_owner"], s["contract_id"]).first_half_end is None


def test_free_mode_optional_break(ctx, s):
    host, cid = s["host_owner"], s["contract_id"]
    live_service.start(ctx, host, cid, LiveMode.FREE)
    live_service.half_time(ctx, host, cid)
    assert live_service.second_half(ctx, host, cid).second_half_start is not None


def test_scorekeeper_can_be_from_either_team(ctx, s):
    guest, cid = s["guest_owner"], s["contract_id"]
    assert live_service.start(ctx, guest, cid, None).started_by == guest.id  # el visitante inicia: es el planillero
    with pytest.raises(PermissionDeniedError) as host:
        live_service.half_time(ctx, s["host_owner"], cid)
    assert host.value.code == "LIVE_NOT_CONTROLLER"
    assert live_service.half_time(ctx, guest, cid).first_half_end is not None


def test_referee_controls(ctx, s):
    referee = new_user(ctx, "arbitro@r.test", UserRole.REFEREE)
    ctx.db.add(RefereeAssignment(contract_id=s["contract_id"], referee_id=referee.id, status="ACCEPTED",
                                 assigned_by=s["host_owner"].id, assigned_at=ctx.clock.now()))
    ctx.db.flush()
    with pytest.raises(PermissionDeniedError) as host:
        live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    assert host.value.code == "LIVE_NOT_CONTROLLER"
    assert live_service.start(ctx, referee, s["contract_id"], None).started_by == referee.id


def test_outsider_404(ctx, s):
    outsider = s["city"]["tres"][0]
    with pytest.raises(NotFoundError):
        live_service.start(ctx, outsider, s["contract_id"], None)


def test_second_start_returns_same(ctx, s):
    first = live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    again = live_service.start(ctx, s["host_owner"], s["contract_id"], LiveMode.FREE)
    assert again.id == first.id
    assert ctx.db.query(MatchLive).count() == 1
    assert [a for a, _ in _events(ctx)] == ["LIVE_STARTED"]


def test_out_of_window(ctx, s, clock):
    clock.advance(timedelta(hours=3, minutes=1))
    with pytest.raises(DomainError) as late:
        live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    assert late.value.code == "LIVE_OUT_OF_WINDOW"


def test_unsigned_or_cancelled(ctx, clock):
    scene = matched_scene(ctx)
    with pytest.raises(ConflictError) as unsigned:
        live_service.start(ctx, scene["host_owner"], scene["contract_id"], None)
    assert unsigned.value.code == "CONTRACT_NOT_SIGNED"
    contract_service.cancel(ctx, scene["host_owner"], scene["contract_id"], "Llueve")
    clock.advance(timedelta(hours=30))
    with pytest.raises(ConflictError) as cancelled:
        live_service.start(ctx, scene["host_owner"], scene["contract_id"], None)
    assert cancelled.value.code == "CONTRACT_CANCELLED"


def test_auto_end(ctx, s, clock):
    live = live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    clock.advance(timedelta(hours=4, minutes=1))
    closed = live_service.get_live(ctx, s["contract_id"])
    assert closed is not None and closed.auto_ended
    assert closed.ended_at == live.first_half_start + timedelta(hours=4)
    assert ("LIVE_AUTO_ENDED", None) in _events(ctx)
