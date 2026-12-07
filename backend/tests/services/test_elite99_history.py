"""Familia 99 (Tarea 6): contexto desde la apertura, anotaciones confirmadas, ligas, copas y líder [SIMULACIÓN]."""

from datetime import timedelta

from sqlalchemy import select

from app.domain.match_stats import PlayerStats
from app.persistence.models_contracts import MatchContract
from app.persistence.models_results import MatchResult
from app.services import (contract_service, cup_queries, cup_service, elite99_history, fixture_service,
                          legend_history, lineup_service, result_service, stat_claim_service)
from tests.services.league_match_helpers import first_kickoff, league_with_teams, play
from tests.services.manager_helpers import confirmed_match


def long_ago(clock):
    return clock.now() - timedelta(days=365)


def test_match_before_unlock_never_counts(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    owner, cid = s["host_owner"], s["contract_id"]
    lineup_service.record(ctx, owner, cid, [(owner.id, 2)])
    [r] = legend_history.context(ctx, owner.id).records
    unlocked = r.played_at + timedelta(minutes=1)  # abrió después del partido...
    confirmed = ctx.db.scalar(select(MatchResult.confirmed_at).where(MatchResult.contract_id == cid))
    assert confirmed > unlocked  # ...y antes de la confirmación: igual no cuenta
    assert elite99_history.context(ctx, owner.id, unlocked).records == []
    assert [x.contract_id for x in elite99_history.context(ctx, owner.id, r.played_at).records] == [cid]


def test_only_confirmed_stats_count(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    host, guest, cid = s["host_owner"], s["guest_owner"], s["contract_id"]
    lineup_service.record(ctx, host, cid, [(host.id, 1)], None,
                          {host.id: PlayerStats(assists=1, saves=4, penalties_saved=2, goalkeeper=True)})
    claims = {c.stat: c for c in stat_claim_service.claims(ctx, guest, cid)}
    stat_claim_service.decide(ctx, guest, claims["ASSIST"].id, accept=True)
    stat_claim_service.decide(ctx, guest, claims["SAVE"].id, accept=False)  # PENALTY_SAVED queda pendiente
    [r] = elite99_history.context(ctx, host.id, long_ago(clock)).records
    assert (r.assists, r.saves, r.penalties_saved) == (1, 0, 0)
    clock.advance(timedelta(hours=73))  # la pendiente vence
    [r] = elite99_history.context(ctx, host.id, long_ago(clock)).records
    assert (r.assists, r.saves, r.penalties_saved) == (1, 0, 0)


def _league(ctx):
    """Calendario de 3 equipos: fecha 1 Cóndores–Bravos, fecha 2 Cóndores–Águilas, fecha 3 Águilas–Bravos."""
    s = league_with_teams(ctx)
    fixtures = fixture_service.generate(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    rounds = {f.round: ctx.db.get(MatchContract, f.contract_id) for f in fixtures}
    owners = {t.id: o for o, t in s["teams"].values()}
    assert [(owners[rounds[n].host_team_id].email[0], owners[rounds[n].guest_team_id].email[0])
            for n in (1, 2, 3)] == [("c", "b"), ("c", "a"), ("a", "b")]
    return s, rounds, owners


def _lineups(ctx, contract, owners, host_goals, guest_goals):
    for team_id, goals in ((contract.host_team_id, host_goals), (contract.guest_team_id, guest_goals)):
        owner = owners[team_id]
        lineup_service.record(ctx, owner, contract.id, [(owner.id, goals)])


def test_league_title_needs_a_match_after_unlock(ctx, clock):
    s, rounds, owners = _league(ctx)
    (c_owner, c_team), b_owner = s["teams"]["c"], s["teams"]["b"][0]
    play(ctx, clock, rounds[1], [c_owner, b_owner], 1, 0)
    _lineups(ctx, rounds[1], owners, 1, 0)
    kickoff = legend_history.context(ctx, c_owner.id).records[0].played_at
    league = s["league"]
    league.champion_team_id = c_team.id  # campeón anotado, pero la temporada sigue abierta
    ctx.db.flush()
    assert elite99_history.context(ctx, c_owner.id, long_ago(clock)).league_titles == frozenset()
    league.closed_at = clock.now()  # cierre de temporada
    ctx.db.flush()
    assert elite99_history.context(ctx, c_owner.id, long_ago(clock)).league_titles == {league.id}
    assert elite99_history.context(ctx, c_owner.id, kickoff).league_titles == {league.id}  # mismo instante vale
    late = kickoff + timedelta(minutes=1)  # abrió antes del cierre, pero no jugó ninguna fecha después
    assert elite99_history.context(ctx, c_owner.id, late).league_titles == frozenset()
    assert elite99_history.context(ctx, b_owner.id, long_ago(clock)).league_titles == frozenset()  # no campeón


def test_cup_top_scorer_sole_and_finished(ctx, clock):
    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    (a_owner, _a), (b_owner, _b), (c_owner, _c) = s["teams"]["a"], s["teams"]["b"], s["teams"]["c"]
    semi = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [b_owner, c_owner], 0, 1)
    lineup_service.record(ctx, c_owner, semi.contract_id, [(c_owner.id, 1)])
    lineup_service.record(ctx, b_owner, semi.contract_id, [(b_owner.id, 0)])
    assert elite99_history.context(ctx, c_owner.id, long_ago(clock)).cup_top_scorer == frozenset()  # sin campeón
    final = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[1].matches[0]
    clock.advance(timedelta(days=4))
    play(ctx, clock, ctx.db.get(MatchContract, final.contract_id), [a_owner, c_owner], 2, 1)
    lineup_service.record(ctx, a_owner, final.contract_id, [(a_owner.id, 2)])
    lineup_service.record(ctx, c_owner, final.contract_id, [(c_owner.id, 1)])
    for owner in (a_owner, c_owner):  # 2 y 2: empate, nadie es el goleador
        assert elite99_history.context(ctx, owner.id, long_ago(clock)).cup_top_scorer == frozenset()
    lineup_service.record(ctx, c_owner, final.contract_id, [(c_owner.id, 0)])  # corrige: el gol no fue suyo
    history = elite99_history.context(ctx, a_owner.id, long_ago(clock))
    [cup_id] = {r.cup_id for r in history.records}
    assert history.cup_top_scorer == {cup_id}
    assert elite99_history.context(ctx, c_owner.id, long_ago(clock)).cup_top_scorer == frozenset()
    kickoff = history.records[0].played_at  # abrió después de su único partido de copa: no cuenta
    assert elite99_history.context(ctx, a_owner.id, kickoff + timedelta(minutes=1)).cup_top_scorer == frozenset()


def test_vs_leader_uses_table_before_kickoff(ctx, clock):
    s, rounds, owners = _league(ctx)
    for contract in rounds.values():
        for team_id in (contract.host_team_id, contract.guest_team_id):
            contract_service.sign(ctx, owners[team_id], contract.id, version=1)
    clock.advance(timedelta(days=17))  # pasaron las tres fechas
    scores = {1: (1, 0), 2: (0, 1), 3: (3, 0)}
    for n in (1, 3, 2):  # la fecha 2 se confirma al final: el orden de confirmación no importa
        contract = rounds[n]
        for team_id in (contract.host_team_id, contract.guest_team_id):
            result_service.report(ctx, owners[team_id], contract.id, *scores[n])
        _lineups(ctx, contract, owners, *scores[n])
    a_owner, b_owner, c_owner = (s["teams"][k][0] for k in "abc")
    # Antes de la fecha 2 solo estaba la 1: Cóndores primero. Antes de la 3, Águilas primero.
    assert elite99_history.context(ctx, a_owner.id, long_ago(clock)).vs_leader == {rounds[2].id}
    assert elite99_history.context(ctx, b_owner.id, long_ago(clock)).vs_leader == {rounds[3].id}
    assert elite99_history.context(ctx, c_owner.id, long_ago(clock)).vs_leader == frozenset()  # fecha 1: sin tabla
