from datetime import timedelta

import pytest

from app.persistence.models_matchday import TeamRating
from app.services import contract_service, match_rating_service, result_service
from tests.services.contract_helpers import matched_scene


@pytest.fixture
def s(ctx, clock):
    scene = matched_scene(ctx)
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)
    clock.advance(timedelta(hours=31))
    return scene


def confirm(ctx, s, host=2, guest=1):
    result_service.report(ctx, s["host_owner"], s["contract_id"], host, guest)
    result_service.report(ctx, s["guest_owner"], s["contract_id"], host, guest)


def test_snapshot_on_confirm(ctx, s):
    confirm(ctx, s)
    cid = s["contract_id"]
    row = match_rating_service.levels(ctx, [cid])[cid]
    assert row.host_before == row.guest_before == 1500
    assert row.host_after > 1500 > row.guest_after
    assert row.host_after == ctx.db.get(TeamRating, s["host"].id).rating


def test_levels_ignores_unrated_contracts(ctx, s):
    assert match_rating_service.levels(ctx, [s["contract_id"]]) == {}
    assert match_rating_service.levels(ctx, []) == {}
