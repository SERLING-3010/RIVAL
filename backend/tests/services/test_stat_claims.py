import json
from datetime import timedelta

import pytest
from sqlalchemy import select

from app.domain.errors import ConflictError, PermissionDeniedError
from app.domain.match_stats import PlayerStats
from app.persistence.models_audit import AuditEvent
from app.services import lineup_service, pending_service, stat_claim_service
from app.services.stat_claim_service import MatchStats
from tests.services.manager_helpers import confirmed_match


def _with_saves(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    owner = s["host_owner"]
    lineup_service.record(ctx, owner, s["contract_id"], [(owner.id, 2)], None,
                          {owner.id: PlayerStats(saves=5, goalkeeper=True)})
    return s


def _waiting(ctx, user):
    return [p for p in pending_service.pending(ctx, user) if p.kind == "CONFIRM_MATCH_STATS"]


def test_rival_confirms_and_it_counts(ctx, clock):
    s = _with_saves(ctx, clock)
    host, guest, contract_id = s["host_owner"], s["guest_owner"], s["contract_id"]
    [mine] = stat_claim_service.claims(ctx, host, contract_id)
    assert (mine.stat, mine.amount, mine.status, mine.can_decide) == ("SAVE", 5, "PENDING", False)
    [theirs] = stat_claim_service.claims(ctx, guest, contract_id)
    assert theirs.can_decide
    [item] = _waiting(ctx, guest)
    assert (item.title, item.target, item.target_id) == ("Confirmar asistencias y atajadas", "contract", contract_id)
    assert not _waiting(ctx, host)
    assert stat_claim_service.confirmed_stats(ctx, host.id) == {}
    stat_claim_service.decide(ctx, guest, mine.id, accept=True)
    assert stat_claim_service.confirmed_stats(ctx, host.id) == {contract_id: MatchStats(saves=5)}
    assert not _waiting(ctx, guest)
    event = ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == "MATCH_STAT_CONFIRMED")).one()
    assert (event.initiated_by, event.approved_by) == (host.id, guest.id)
    assert json.loads(event.after_json)["stat"] == "SAVE"


def test_own_team_cannot_decide(ctx, clock):
    s = _with_saves(ctx, clock)
    [mine] = stat_claim_service.claims(ctx, s["host_owner"], s["contract_id"])
    with pytest.raises(PermissionDeniedError) as own:
        stat_claim_service.decide(ctx, s["host_owner"], mine.id, accept=True)
    assert own.value.code == "RIVAL_ONLY"


def test_twice_refused(ctx, clock):
    s = _with_saves(ctx, clock)
    [claim] = stat_claim_service.claims(ctx, s["guest_owner"], s["contract_id"])
    stat_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=True)
    with pytest.raises(ConflictError) as twice:
        stat_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=False)
    assert twice.value.code == "STAT_CLAIM_DECIDED"


def test_expired_after_72h_does_not_count(ctx, clock):
    s = _with_saves(ctx, clock)
    [claim] = stat_claim_service.claims(ctx, s["guest_owner"], s["contract_id"])
    clock.advance(timedelta(hours=73))
    [late] = stat_claim_service.claims(ctx, s["guest_owner"], s["contract_id"])
    assert (late.status, late.can_decide) == ("EXPIRED", False)
    assert not _waiting(ctx, s["guest_owner"])
    with pytest.raises(ConflictError) as expired:
        stat_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=True)
    assert expired.value.code == "STAT_CLAIM_EXPIRED"
    assert stat_claim_service.confirmed_stats(ctx, s["host_owner"].id) == {}


def test_rejected_does_not_count(ctx, clock):
    s = _with_saves(ctx, clock)
    [claim] = stat_claim_service.claims(ctx, s["guest_owner"], s["contract_id"])
    stat_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=False)
    assert stat_claim_service.confirmed_stats(ctx, s["host_owner"].id) == {}
    event = ctx.db.scalars(select(AuditEvent).where(AuditEvent.action == "MATCH_STAT_REJECTED")).one()
    assert (event.initiated_by, event.approved_by) == (s["host_owner"].id, s["guest_owner"].id)


def test_confirmed_rows_are_summed_per_match(ctx, clock):
    s = confirmed_match(ctx, clock, 3, 1)
    owner = s["host_owner"]
    lineup_service.record(ctx, owner, s["contract_id"], [(owner.id, 0)], None,
                          {owner.id: PlayerStats(saves=4, penalties_saved=1, goalkeeper=True)})
    for claim in stat_claim_service.claims(ctx, s["guest_owner"], s["contract_id"]):
        stat_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=True)
    assert stat_claim_service.confirmed_stats(ctx, owner.id) == {
        s["contract_id"]: MatchStats(saves=4, penalties_saved=1)}
