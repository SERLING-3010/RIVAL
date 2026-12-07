"""Jugadores por lado (Sprint 35): por defecto el de la modalidad, o el que elijan (3 vs 3, 11 vs 11…)."""

from dataclasses import replace

import pytest

from app.domain.errors import DomainError
from app.domain.geo import SearchScope
from app.services import contract_queries, match_offer_service, match_request_service
from tests.services.match_helpers import offer_input, request_input, setup_city


def test_default_comes_from_the_modality_and_can_be_changed(ctx):
    city = setup_city(ctx)
    host_owner, host = city["uno"]
    default = match_request_service.create_request(ctx, host_owner, host.id, request_input(ctx, scope=SearchScope.CITY))
    assert default.players_per_side == 7  # F7
    three = match_request_service.create_request(
        ctx, host_owner, host.id, replace(request_input(ctx, scope=SearchScope.CITY), players_per_side=3))
    assert three.players_per_side == 3
    with pytest.raises(DomainError) as bad:
        match_request_service.create_request(
            ctx, host_owner, host.id, replace(request_input(ctx, scope=SearchScope.CITY), players_per_side=12))
    assert bad.value.code == "PLAYERS_PER_SIDE_OUT_OF_RANGE"


def test_the_contract_keeps_the_agreed_number(ctx):
    city = setup_city(ctx)
    host_owner, host = city["uno"]
    guest_owner, guest = city["dos"]
    request = match_request_service.create_request(
        ctx, host_owner, host.id, replace(request_input(ctx, scope=SearchScope.CITY), players_per_side=5))
    offer = match_offer_service.make_offer(ctx, guest_owner, guest.id, request.id, offer_input(ctx))
    match_offer_service.decide(ctx, host_owner, offer.id, accept=True)
    contract = contract_queries.team_contracts(ctx, host_owner, host.id)[0]
    detail = contract_queries.get_contract(ctx, host_owner, contract.id)
    assert detail.current.terms.players_per_side == 5
