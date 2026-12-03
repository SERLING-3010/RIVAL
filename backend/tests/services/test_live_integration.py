from datetime import timedelta

import pytest

from app.persistence.models_teams import TeamMembership
from app.services import contract_service, live_service, pending_service, result_service
from tests.services.contract_helpers import matched_scene
from tests.services.test_team_service import new_user


@pytest.fixture
def early(ctx, clock):
    """Partido firmado; el reloj queda 20 minutos antes de la hora pactada (30 h después de la oferta)."""
    scene = matched_scene(ctx)
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)
    clock.advance(timedelta(hours=29, minutes=40))
    return scene


def _kinds(ctx, user):
    return [(i.kind, i.target_id) for i in pending_service.pending(ctx, user)]


def test_report_after_live_end_before_kickoff(ctx, early, clock):
    live_service.start(ctx, early["host_owner"], early["contract_id"], None)
    clock.advance(timedelta(minutes=10))
    live_service.end(ctx, early["host_owner"], early["contract_id"])
    result = result_service.report(ctx, early["host_owner"], early["contract_id"], 2, 1)
    assert result.status == "PENDING"  # el modo en vivo nunca confirma solo: falta el rival


def test_live_pending_item(ctx, early, clock):
    player = new_user(ctx, "hincha@r.test")
    ctx.db.add(TeamMembership(team_id=early["guest"].id, user_id=player.id, role="PLAYER", joined_at=clock.now()))
    ctx.db.flush()
    cid = early["contract_id"]
    live_service.start(ctx, early["host_owner"], cid, None)
    assert ("LIVE_MATCH", cid) in _kinds(ctx, player)
    live_service.end(ctx, early["host_owner"], cid)
    assert ("LIVE_MATCH", cid) not in _kinds(ctx, player)
    assert ("REPORT_RESULT", cid) in _kinds(ctx, early["host_owner"])
