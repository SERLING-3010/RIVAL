import json

import pytest
from sqlalchemy import select

from app.domain.errors import DomainError
from app.domain.match_stats import PlayerStats
from app.persistence.models_audit import AuditEvent
from app.persistence.models_cards import StatClaim
from app.persistence.models_manager import MatchAppearance
from app.services import lineup_service, stat_claim_service
from tests.services.manager_helpers import add_player, confirmed_match


def _keeper(ctx, s):
    from app.persistence.models_teams import Team, TeamMembership
    team_id = ctx.db.scalars(select(TeamMembership.team_id).where(TeamMembership.user_id == s["host_owner"].id)).first()
    return add_player(ctx, ctx.db.get(Team, team_id), "keeper@example.com")


def _record(ctx, s, keeper, stats, scorer_goals=2):
    owner = s["host_owner"]
    lineup_service.record(ctx, owner, s["contract_id"], [(owner.id, scorer_goals), (keeper.id, 0)], None, stats)


def _claims(ctx):
    return list(ctx.db.scalars(select(StatClaim).order_by(StatClaim.id)))


def test_lineup_stores_goalkeeper_and_pending_stat_claims(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    keeper = _keeper(ctx, s)
    _record(ctx, s, keeper, {keeper.id: PlayerStats(saves=5, penalties_saved=1, goalkeeper=True)})
    flags = {a.user_id: a.goalkeeper for a in ctx.db.scalars(select(MatchAppearance))}
    assert flags == {s["host_owner"].id: False, keeper.id: True}
    assert sorted((c.stat, c.amount, c.status) for c in _claims(ctx)) == [("PENALTY_SAVED", 1, "PENDING"), ("SAVE", 5, "PENDING")]
    event = ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == "LINEUP_RECORDED")).one()
    assert json.loads(event.after_json)["stats"] == {str(keeper.id): {"saves": 5, "penalties_saved": 1, "goalkeeper": True}}


def test_old_sheet_without_stats_still_records(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    keeper = _keeper(ctx, s)
    _record(ctx, s, keeper, None)
    assert _claims(ctx) == []
    event = ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == "LINEUP_RECORDED")).one()
    assert json.loads(event.after_json)["stats"] == {}


def test_correcting_sheet_resets_stat_claims(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    keeper = _keeper(ctx, s)
    _record(ctx, s, keeper, {keeper.id: PlayerStats(saves=5, goalkeeper=True)})
    [first] = _claims(ctx)
    first.status = "CONFIRMED"
    ctx.db.flush()
    _record(ctx, s, keeper, {keeper.id: PlayerStats(saves=3, goalkeeper=True)})
    [again] = _claims(ctx)
    assert (again.stat, again.amount, again.status) == ("SAVE", 3, "PENDING")
    assert stat_claim_service.confirmed_stats(ctx, keeper.id) == {}


def test_invalid_stats_refused_and_nothing_saved(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    keeper = _keeper(ctx, s)
    _record(ctx, s, keeper, {keeper.id: PlayerStats(saves=5, goalkeeper=True)})
    two = {keeper.id: PlayerStats(saves=1, goalkeeper=True), s["host_owner"].id: PlayerStats(goalkeeper=True)}
    with pytest.raises(DomainError) as refused:
        _record(ctx, s, keeper, two, scorer_goals=1)
    assert refused.value.code == "TWO_GOALKEEPERS"
    assert [(c.stat, c.amount) for c in _claims(ctx)] == [("SAVE", 5)]
    assert {a.user_id: a.goals for a in ctx.db.scalars(select(MatchAppearance))} == {s["host_owner"].id: 2, keeper.id: 0}
