"""Karma de las cartas Prodigio armado desde la base."""

from dataclasses import replace
from datetime import timedelta

from app.persistence.models_matchday import CallUp, MatchCheckIn
from app.persistence.models_moderation import Sanction
from app.services import legend_history, lineup_service, prodigy_karma_service
from tests.services.manager_helpers import confirmed_match


def _scene(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    user = s["host_owner"]
    lineup_service.record(ctx, user, s["contract_id"], [(user.id, 1)])
    [r] = legend_history.context(ctx, user.id).records
    return s, user, r


def _sanction(ctx, user_id, at, status="ACTIVE"):
    ctx.db.add(Sanction(user_id=user_id, kind="WARNING", reason="x", status=status, decided_by=user_id, created_at=at))
    ctx.db.flush()


def test_checkin_and_callup(ctx, clock):
    s, user, r = _scene(ctx, clock)
    assert prodigy_karma_service.for_user(ctx, user.id, [r]).hero == 0
    now = ctx.clock.now()
    ctx.db.add(MatchCheckIn(contract_id=r.contract_id, user_id=user.id, checked_in_at=now))
    ctx.db.add(CallUp(contract_id=r.contract_id, team_id=r.team_id, user_id=user.id, status="GOING",
                      invited_by=user.id, invited_at=now))
    ctx.db.flush()
    assert prodigy_karma_service.for_user(ctx, user.id, [r]).hero == 2
    call = ctx.db.query(CallUp).one()
    call.status = "INVITED"  # sin aceptar no suma
    ctx.db.flush()
    assert prodigy_karma_service.for_user(ctx, user.id, [r]).hero == 1


def test_villain_flags(ctx, clock):
    s, user, r = _scene(ctx, clock)
    first = replace(r, contract_id=r.contract_id + 100, result="W", scored=5, conceded=0, goals=3)
    again = replace(r, result="W", scored=1, conceded=0, goals=0)
    k = prodigy_karma_service.for_user(ctx, user.id, [first, again])
    assert k.villain == 3  # victoria por 5 + hat-trick + revancha ganada
    assert k.side == "VILLANO"


def test_sanction_window(ctx, clock):
    s, user, r = _scene(ctx, clock)
    _sanction(ctx, user.id, r.played_at)
    _sanction(ctx, user.id, r.played_at + timedelta(days=5))  # posterior a la ventana
    _sanction(ctx, user.id, r.played_at - timedelta(days=5))  # anterior
    _sanction(ctx, user.id, r.played_at, status="REVOKED")
    assert prodigy_karma_service.for_user(ctx, user.id, [r]).hero == -5


def test_sanction_window_uses_played_dates_not_confirmation_order(ctx, clock):
    """Un partido jugado antes se confirmó al final: la ventana va del primer al último partido jugado."""
    s, user, r = _scene(ctx, clock)
    later = replace(r, contract_id=r.contract_id + 100, played_at=r.played_at + timedelta(days=10))
    _sanction(ctx, user.id, r.played_at + timedelta(days=5))
    assert prodigy_karma_service.for_user(ctx, user.id, [later, r]).hero == -5
