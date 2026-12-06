"""La copa marca la semifinal (ronda anterior a la final) en el registro de leyenda."""

from datetime import timedelta

from app.persistence.models_contracts import MatchContract
from app.persistence.models_cup import CupMatch, LeagueCup
from app.services import cup_queries, cup_service, legend_history, lineup_service
from tests.services.league_match_helpers import first_kickoff, league_with_teams, play


def test_cup_semifinal_is_marked(ctx, clock):
    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    c_owner = s["teams"]["c"][0]
    semi = cup_queries.bracket(ctx, c_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [s["teams"]["b"][0], c_owner], 0, 1)
    lineup_service.record(ctx, c_owner, semi.contract_id, [(c_owner.id, 1)])
    final = cup_queries.bracket(ctx, c_owner, s["league"].id).rounds[1].matches[0]
    clock.advance(timedelta(days=4))
    play(ctx, clock, ctx.db.get(MatchContract, final.contract_id), [s["teams"]["a"][0], c_owner], 3, 1)
    lineup_service.record(ctx, c_owner, final.contract_id, [(c_owner.id, 1)])

    def flags():
        return [(r.cup_semi, r.cup_final) for r in legend_history.context(ctx, c_owner.id).records]
    assert flags() == [(True, False), (False, True)]
    ctx.db.get(LeagueCup, ctx.db.get(CupMatch, semi.id).cup_id).rounds = 3  # con 3 rondas, la 2 es semifinal
    ctx.db.get(CupMatch, final.id).round = 2
    ctx.db.get(CupMatch, semi.id).round = 1
    assert flags() == [(False, False), (True, False)]
