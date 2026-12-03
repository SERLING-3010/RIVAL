"""Próximo partido para la tarjeta de Inicio (Sprint 40)."""

from datetime import timedelta

from app.domain.geo import SearchScope
from app.services import (contract_queries, contract_service, live_service, match_offer_service,
                          match_request_service, next_match, result_service)
from tests.services.contract_helpers import matched_scene
from tests.services.match_helpers import offer_input, request_input
from tests.services.test_rival_service import make_team


def _signed(ctx):
    scene = matched_scene(ctx)
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)
    return scene


def test_nothing_until_signed(ctx):
    scene = matched_scene(ctx)
    assert next_match.for_user(ctx, scene["host_owner"]) is None


def test_signed_match_for_both_teams(ctx):
    s = _signed(ctx)
    mine = next_match.for_user(ctx, s["host_owner"])
    theirs = next_match.for_user(ctx, s["guest_owner"])
    assert mine is not None and theirs is not None
    assert (mine.contract_id, mine.my_team_id, mine.host.name, mine.live_phase) == (
        s["contract_id"], s["host"].id, "Águilas", None)
    assert theirs.my_team_id == s["guest"].id
    assert mine.place_note == "Cancha de arena"


def test_live_running_then_gone_when_ended(ctx, clock):
    s = _signed(ctx)
    clock.advance(timedelta(hours=30))
    live_service.start(ctx, s["host_owner"], s["contract_id"], None)
    running = next_match.for_user(ctx, s["guest_owner"])
    assert running is not None and running.live_phase == "FIRST_HALF"
    live_service.end(ctx, s["host_owner"], s["contract_id"])
    assert next_match.for_user(ctx, s["guest_owner"]) is None


def test_gone_after_confirmed_or_long_past(ctx, clock):
    s = _signed(ctx)
    clock.advance(timedelta(hours=32))
    assert next_match.for_user(ctx, s["host_owner"]) is not None  # 2 h después aún puede iniciarse en vivo
    for owner in (s["host_owner"], s["guest_owner"]):
        result_service.report(ctx, owner, s["contract_id"], 1, 0)
    assert next_match.for_user(ctx, s["host_owner"]) is None
    other = _signed_far(ctx, clock)
    assert next_match.for_user(ctx, other["host_owner"]) is None


def _signed_far(ctx, clock):
    """Un partido firmado cuya hora pasó hace más de 3 h sin partido en vivo."""
    a_owner, a = make_team(ctx, "far1@r.test", "Halcones", "Barrio Uno")
    b_owner, b = make_team(ctx, "far2@r.test", "Pumas", "Barrio Dos")
    req = match_request_service.create_request(ctx, a_owner, a.id, request_input(ctx, scope=SearchScope.CITY))
    offer = match_offer_service.make_offer(ctx, b_owner, b.id, req.id, offer_input(ctx))
    match_offer_service.decide(ctx, a_owner, offer.id, accept=True)
    cid = contract_queries.team_contracts(ctx, a_owner, a.id)[0].id
    for owner in (a_owner, b_owner):
        contract_service.sign(ctx, owner, cid, version=1)
    clock.advance(timedelta(hours=34))  # 4 h después de la hora pactada
    return {"host_owner": a_owner}
