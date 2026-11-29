"""Refuerzos y ficha al empezar (Sprint 32)."""

from datetime import timedelta

import pytest

from app.domain.errors import ConflictError, DomainError, PermissionDeniedError
from app.domain.roles import UserRole
from app.services import (callup_service, card_profile_service, contract_service, guest_service, lineup_service,
                          manager_queries, pending_service, player_rating_service, result_service)
from app.services.card_profile_service import CardProfileInput
from tests.services.contract_helpers import matched_scene
from tests.services.manager_helpers import add_player
from tests.services.test_team_service import new_user


@pytest.fixture
def s(ctx):
    scene = matched_scene(ctx)
    scene["free"] = new_user(ctx, "libre@r.test")  # agente libre: sin equipo
    return scene


def test_free_agent_plays_as_guest_and_progresses(ctx, s, clock):
    free = s["free"]
    guest = guest_service.invite(ctx, s["host_owner"], s["contract_id"], free.id)
    assert [i.kind for i in pending_service.pending(ctx, free)] == ["GUEST_INVITE"]
    with pytest.raises(DomainError):  # todavía no aceptó: no se puede convocar
        callup_service.call_up(ctx, s["host_owner"], s["contract_id"], [free.id])
    with pytest.raises(PermissionDeniedError):  # nadie acepta por él
        guest_service.decide(ctx, s["host_owner"], guest.id, accept=True)
    assert guest_service.decide(ctx, free, guest.id, accept=True).status == "ACTIVE"
    callup_service.call_up(ctx, s["host_owner"], s["contract_id"], [free.id])
    for owner in (s["host_owner"], s["guest_owner"]):
        contract_service.sign(ctx, owner, s["contract_id"], version=1)
    clock.advance(timedelta(hours=31))
    for owner in (s["host_owner"], s["guest_owner"]):
        result_service.report(ctx, owner, s["contract_id"], 2, 0)
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(free.id, 2), (s["host_owner"].id, 0)])
    card = manager_queries.player_card(ctx, s["host_owner"], free.id)
    assert (card.matches, card.goals, card.wins, card.teams) == (1, 2, 1, [])  # progresa sin unirse al equipo
    assert [p.user_id for p in player_rating_service.to_rate(ctx, free, s["contract_id"])] == [s["host_owner"].id]


def test_guest_rules(ctx, s):
    with pytest.raises(DomainError) as has_team:  # quien tiene equipo va por préstamo
        guest_service.invite(ctx, s["host_owner"], s["contract_id"], add_player(ctx, s["city"]["tres"][1], "x@r.test").id)
    assert has_team.value.code == "GUEST_HAS_TEAM"
    coach = new_user(ctx, "dt@r.test", role=UserRole.COACH)
    with pytest.raises(DomainError):
        guest_service.invite(ctx, s["host_owner"], s["contract_id"], coach.id)
    guest = guest_service.invite(ctx, s["host_owner"], s["contract_id"], s["free"].id)
    with pytest.raises(ConflictError):
        guest_service.invite(ctx, s["guest_owner"], s["contract_id"], s["free"].id)  # ya invitado a este partido
    with pytest.raises(PermissionDeniedError):  # el rival no cancela
        guest_service.cancel(ctx, s["guest_owner"], guest.id)
    assert guest_service.decide(ctx, s["free"], guest.id, accept=False).status == "DECLINED"
    guest_service.invite(ctx, s["host_owner"], s["contract_id"], s["free"].id)  # se puede volver a invitar
    for i in range(2):
        guest_service.invite(ctx, s["host_owner"], s["contract_id"], new_user(ctx, f"libre{i}@r.test").id)
    with pytest.raises(ConflictError) as full:
        guest_service.invite(ctx, s["host_owner"], s["contract_id"], new_user(ctx, "cuarto@r.test").id)
    assert full.value.code == "GUESTS_FULL"
    assert len(guest_service.for_contract(ctx, s["host_owner"], s["contract_id"])) == 4  # 1 rechazada + 3 abiertas


def test_card_profile_for_player_and_coach(ctx):
    player = new_user(ctx, "ficha@r.test")
    with pytest.raises(DomainError):
        card_profile_service.save(ctx, player, CardProfileInput(position="DEL"))  # falta el pie
    with pytest.raises(DomainError):
        card_profile_service.save(ctx, player, CardProfileInput(position="XX", foot="LEFT"))
    card_profile_service.save(ctx, player, CardProfileInput(position="MED", foot="LEFT", nickname="  El Pibe "))
    assert (player.position, player.preferred_foot, player.card_nickname) == ("Mediocampista", "LEFT", "El Pibe")
    assert player.card_name_choice == "FULL"  # Sprint 35: por defecto, nombre completo
    with pytest.raises(DomainError):  # mostrar apodo sin apodo
        card_profile_service.save(ctx, player, CardProfileInput(position="MED", foot="LEFT", name_choice="NICKNAME"))
    card_profile_service.save(ctx, player, CardProfileInput(position="MED", foot="LEFT", nickname="El Pibe",
                                                            name_choice="NICKNAME"))
    assert player.card_name_choice == "NICKNAME"
    coach = new_user(ctx, "pizarra@r.test", role=UserRole.COACH)
    with pytest.raises(DomainError):
        card_profile_service.save(ctx, coach, CardProfileInput(formation="9-9", style="BALANCED"))
    card_profile_service.save(ctx, coach, CardProfileInput(formation="2-3-1", style="COUNTER"))
    assert (coach.coach_formation, coach.coach_style) == ("2-3-1", "COUNTER")
