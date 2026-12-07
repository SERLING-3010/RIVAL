"""DT invitado (Sprint 37): un equipo trae a un DT libre; si tiene DT, solo su DT lo cede."""

from datetime import timedelta

import pytest
from sqlalchemy import select

from app.domain.errors import ConflictError, DomainError, PermissionDeniedError
from app.domain.roles import UserRole
from app.persistence.models_coach import MatchCoach
from app.persistence.models_teams import TeamMembership
from app.services import (coach_card_service, coach_guest_service, coach_search, contract_queries, contract_service,
                          lineup_service, pending_service, result_service)
from tests.services.contract_helpers import matched_scene
from tests.services.test_team_service import new_user


@pytest.fixture
def s(ctx):
    scene = matched_scene(ctx)
    scene["coach"] = new_user(ctx, "dtlibre@r.test", role=UserRole.COACH)
    return scene


def _play(ctx, s, clock, host_admin=None) -> int:
    """Firman, se juega, reportan 2-0 y el local registra la planilla. Devuelve el DT guardado del local."""
    for owner in (host_admin or s["host_owner"], s["guest_owner"]):
        contract_service.sign(ctx, owner, s["contract_id"], version=1)
    clock.advance(timedelta(hours=31))
    for owner in (host_admin or s["host_owner"], s["guest_owner"]):
        result_service.report(ctx, owner, s["contract_id"], 2, 0)
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(s["host_owner"].id, 2)])
    return ctx.db.scalar(select(MatchCoach.coach_id).where(MatchCoach.contract_id == s["contract_id"],
                                                          MatchCoach.team_id == s["host"].id))


def test_team_without_coach_brings_a_guest_coach(ctx, s, clock):
    coach = s["coach"]
    assert [c.user_id for c in coach_search.free_coaches(ctx, s["host_owner"], "FOOTBALL", "Barranquilla")] == [coach.id]
    invite = coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], coach.id)
    assert [i.kind for i in pending_service.pending(ctx, coach)] == ["COACH_GUEST_INVITE"]
    with pytest.raises(PermissionDeniedError):  # nadie acepta por él
        coach_guest_service.decide(ctx, s["host_owner"], invite.id, accept=True)
    assert coach_guest_service.decide(ctx, coach, invite.id, accept=True).status == "ACTIVE"
    assert _play(ctx, s, clock) == coach.id
    card = coach_card_service.card(ctx, coach.id)
    assert (card.matches, card.wins, card.teams) == (1, 1, [])  # su carta progresa sin dirigir el equipo


def test_only_the_team_coach_cedes_the_match(ctx, s, clock):
    team_coach = new_user(ctx, "dtcasa@r.test", role=UserRole.COACH)
    s["host"].memberships.append(TeamMembership(user_id=team_coach.id, role="COACH", joined_at=ctx.clock.now()))
    ctx.db.flush()
    with pytest.raises(PermissionDeniedError):  # con DT, el capitán no lo reemplaza
        coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], s["coach"].id)
    assert [c.user_id for c in coach_search.free_coaches(ctx, s["host_owner"], "FOOTBALL", "Barranquilla")] == [
        s["coach"].id]  # quien dirige un equipo no sale como libre
    invite = coach_guest_service.invite(ctx, team_coach, s["contract_id"], s["coach"].id)
    shown = lambda: [(c.side, c.user_id, c.guest)  # noqa: E731
                     for c in contract_queries.get_contract(ctx, s["guest_owner"], s["contract_id"]).coaches]
    assert shown() == [("HOST", team_coach.id, False)]  # sin aceptar, la pantalla muestra al DT del equipo
    coach_guest_service.decide(ctx, s["coach"], invite.id, accept=True)
    assert shown() == [("HOST", s["coach"].id, True)]
    assert _play(ctx, s, clock, team_coach) == s["coach"].id  # el partido es del DT invitado, no del DT del equipo


def test_without_acceptance_the_team_coach_stays(ctx, s, clock):
    team_coach = new_user(ctx, "dtcasa@r.test", role=UserRole.COACH)
    s["host"].memberships.append(TeamMembership(user_id=team_coach.id, role="COACH", joined_at=ctx.clock.now()))
    ctx.db.flush()
    coach_guest_service.invite(ctx, team_coach, s["contract_id"], s["coach"].id)
    assert _play(ctx, s, clock, team_coach) == team_coach.id


def test_coach_guest_rules(ctx, s):
    with pytest.raises(DomainError) as not_coach:
        coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], new_user(ctx, "jugador@r.test").id)
    assert not_coach.value.code == "COACH_GUEST_NOT_COACH"
    busy = new_user(ctx, "dtocupado@r.test", role=UserRole.COACH)
    s["city"]["tres"][1].memberships.append(TeamMembership(user_id=busy.id, role="COACH", joined_at=ctx.clock.now()))
    ctx.db.flush()
    with pytest.raises(DomainError) as has_team:
        coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], busy.id)
    assert has_team.value.code == "COACH_GUEST_HAS_TEAM"
    invite = coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], s["coach"].id)
    with pytest.raises(ConflictError):  # un DT invitado por equipo y partido
        coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], new_user(ctx, "otro@r.test",
                                                                                   role=UserRole.COACH).id)
    with pytest.raises(ConflictError):  # el mismo DT no dirige a los dos
        coach_guest_service.invite(ctx, s["guest_owner"], s["contract_id"], s["coach"].id)
    with pytest.raises(PermissionDeniedError):  # el rival no cancela
        coach_guest_service.cancel(ctx, s["guest_owner"], invite.id)
    assert coach_guest_service.decide(ctx, s["coach"], invite.id, accept=False).status == "DECLINED"
    again = coach_guest_service.invite(ctx, s["host_owner"], s["contract_id"], s["coach"].id)
    assert coach_guest_service.cancel(ctx, s["host_owner"], again.id).status == "CANCELLED"
    assert [g.status for g in coach_guest_service.for_contract(ctx, s["host_owner"], s["contract_id"])] == [
        "DECLINED", "CANCELLED"]
