"""Historial del jugador para las láminas de leyenda (Sprint 42)."""

from datetime import timedelta

import pytest
from sqlalchemy import delete, select

from app.persistence.models_cards import GoalClaim
from app.persistence.models_contracts import MatchContract
from app.persistence.models_match_rating import MatchRating
from app.services import (contract_service, cup_queries, cup_service, goal_claim_service, guest_service,
                          legend_history, lineup_service, live_goal_service, live_service, result_service)
from app.services.legend_city import CityCheck, top_flags
from tests.services.contract_helpers import matched_scene
from tests.services.league_match_helpers import first_kickoff, league_with_teams, play
from tests.services.manager_helpers import add_player, confirmed_match
from tests.services.test_team_service import new_user


def test_record_fields(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    mate = add_player(ctx, s["guest"], "companero@r.test")
    lineup_service.record(ctx, s["guest_owner"], s["contract_id"], [(s["guest_owner"].id, 1), (mate.id, 0)])
    legend = legend_history.context(ctx, s["guest_owner"].id)
    [r] = legend.records
    assert (r.away, r.opponent_id, r.opponent_neighborhood, r.as_guest) == (True, s["host"].id, "Barrio Uno", False)
    assert (r.goals, r.scored, r.conceded, r.result, r.same_city) == (1, 1, 2, "L", True)
    assert r.timeline is None and r.half_time is None and r.cup_id is None
    assert r.my_level_before == r.opp_level_before == 1500 and r.my_level_after is not None
    assert legend.team_matches == {s["guest"].id: [s["contract_id"]]}
    assert legend.teammate_goals == {s["guest"].id: [(r.played_at, mate.id, 0)]}  # sin el propio jugador


@pytest.fixture
def early(ctx, clock):
    scene = matched_scene(ctx)
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)
    clock.advance(timedelta(hours=29, minutes=40))
    return scene


def _live_match(ctx, clock, s, host_score, guest_score):
    """En vivo: gol del local (su dueño) en el 1.er tiempo y gol sin asignar del visitante en el 2.º."""
    host, cid = s["host_owner"], s["contract_id"]
    live_service.start(ctx, host, cid, None)
    clock.advance(timedelta(minutes=10))
    live_goal_service.add(ctx, host, cid, s["host"].id, host.id, "CABEZA")
    clock.advance(timedelta(minutes=20))
    live_service.half_time(ctx, host, cid)
    live_service.second_half(ctx, host, cid)
    clock.advance(timedelta(minutes=5))
    live_goal_service.add(ctx, host, cid, s["guest"].id, None, None)
    live_service.end(ctx, host, cid)
    for owner in (host, s["guest_owner"]):
        result_service.report(ctx, owner, cid, host_score, guest_score)
    lineup_service.record(ctx, host, cid, [(host.id, host_score)], kinds={host.id: ["CABEZA"]})
    claim = ctx.db.scalar(select(GoalClaim).where(GoalClaim.contract_id == cid))
    goal_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=True)


def test_live_timeline_used(ctx, clock, early):
    _live_match(ctx, clock, early, 1, 1)
    [r] = legend_history.context(ctx, early["host_owner"].id).records
    assert r.timeline is not None and len(r.timeline) == 2
    mine, theirs = r.timeline
    assert (mine.mine_team, mine.by_me, mine.period, mine.kind, mine.scorer) == (
        True, True, 1, "CABEZA", early["host_owner"].id)
    assert (theirs.mine_team, theirs.by_me, theirs.period, theirs.kind, theirs.scorer) == (False, False, 2, None, None)
    assert r.half_time == (1, 0) and r.half_minutes is not None


def test_live_mismatch_ignored(ctx, clock, early):
    _live_match(ctx, clock, early, 1, 0)  # en vivo quedó 1-1, confirmado 1-0
    [r] = legend_history.context(ctx, early["host_owner"].id).records
    assert r.timeline is None and r.half_time is None


def test_guest_flag(ctx, clock):
    s = matched_scene(ctx)
    free = new_user(ctx, "libre@r.test")
    invite = guest_service.invite(ctx, s["host_owner"], s["contract_id"], free.id)
    guest_service.decide(ctx, free, invite.id, accept=True)
    for owner in (s["host_owner"], s["guest_owner"]):
        contract_service.sign(ctx, owner, s["contract_id"], version=1)
    clock.advance(timedelta(hours=31))
    for owner in (s["host_owner"], s["guest_owner"]):
        result_service.report(ctx, owner, s["contract_id"], 2, 0)
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(free.id, 2), (s["host_owner"].id, 0)])
    [r] = legend_history.context(ctx, free.id).records
    assert r.as_guest and r.team_id == s["host"].id and not r.away


def test_cup_fields_and_conceded(ctx, clock):
    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    a_owner, a_team = s["teams"]["a"]
    c_owner, c_team = s["teams"]["c"]
    semi = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [s["teams"]["b"][0], c_owner], 0, 1)
    lineup_service.record(ctx, c_owner, semi.contract_id, [(c_owner.id, 1)])
    final = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[1].matches[0]
    clock.advance(timedelta(days=4))
    play(ctx, clock, ctx.db.get(MatchContract, final.contract_id), [a_owner, c_owner], 3, 1)
    lineup_service.record(ctx, c_owner, final.contract_id, [(c_owner.id, 1)])
    legend = legend_history.context(ctx, c_owner.id)
    first, last = legend.records
    assert (first.cup_round, first.cup_final, last.cup_round, last.cup_final) == (1, False, 2, True)
    assert not last.cup_champion and first.cup_id == last.cup_id is not None
    assert legend.cup_conceded[(c_team.id, last.cup_id)] == first.conceded + last.conceded == 3
    lineup_service.record(ctx, a_owner, final.contract_id, [(a_owner.id, 3)])
    [won] = legend_history.context(ctx, a_owner.id).records
    assert won.cup_final and won.cup_champion


def test_city_top(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    lineup_service.record(ctx, s["guest_owner"], s["contract_id"], [(s["guest_owner"].id, 1)])
    [r] = legend_history.context(ctx, s["guest_owner"].id).records
    assert r.opp_city_top  # todos arrancan en 1500: el rival empata el máximo
    city, at, tres = s["host"].city_key, (clock.now(), 10**6), s["city"]["tres"][1].id
    flags = top_flags(ctx, [CityCheck(1, city, s["host"].id, 1499.0, at), CityCheck(2, city, s["host"].id, None, at),
                            CityCheck(3, city, s["host"].id, 1500.0, at), CityCheck(4, city, tres, 1500.0, at),
                            CityCheck(5, city, tres, 1500.0, (r.played_at, 0))])
    # 4: Águilas ya subió de 1500 al ganar; 5: antes de ese partido aún no contaba
    assert flags == {1: False, 2: False, 3: True, 4: False, 5: True}


def test_city_top_unknown_without_rating(ctx, clock):  # partidos de antes de los niveles: no se supone 1500
    s = confirmed_match(ctx, clock, 2, 1)
    ctx.db.execute(delete(MatchRating).where(MatchRating.contract_id == s["contract_id"]))
    city, tres = s["host"].city_key, s["city"]["tres"][1].id
    assert top_flags(ctx, [CityCheck(1, city, tres, 1500.0, (clock.now(), 10**6))]) == {1: False}
