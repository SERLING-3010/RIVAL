"""Cartas de evento y carta que se muestra (Sprint 36)."""

from datetime import UTC, date, datetime, timedelta

import pytest

from app.domain import event_rules as rules
from app.domain.errors import DomainError
from app.domain.event_rules import Played
from app.services import event_card_service, event_periodic, lineup_service, showcase_service
from tests.services.manager_helpers import add_player, confirmed_match

NOW = datetime(2026, 11, 23, 15, tzinfo=UTC)


def p(user, result="W", goals=0, stars=None):  # type: ignore[no-untyped-def]
    return Played(user, 1, result, goals, stars, NOW)


def test_score_ranking_and_periods():
    assert rules.match_score(p(1, "W", 2, 4.0)) == 3 + 4 + 4
    assert rules.ranking([p(1, "L"), p(2, "W", 1), p(3, "W", 1, 5.0), p(2, "D")]) == [3, 2]  # 1 suma 0
    assert rules.ranking([p(1, "W", 3)], min_matches=2) == []
    assert rules.week_key(NOW) == ("2026-W48", "Fecha 48")
    assert rules.month_key(NOW) == ("2026-11", "Noviembre 2026")
    start, end = rules.week_bounds(date(2026, 11, 30))
    assert (start.date(), end.date()) == (date(2026, 11, 23), date(2026, 11, 30))
    assert [k for k, _n in rules.moment_feats(5, {"CHILENA"}, True)] == ["MANITA", "CHILENA", "FINAL"]


def test_lineup_gives_duel_moment_and_record(ctx, clock):
    s = confirmed_match(ctx, clock, 5, 1)
    striker = add_player(ctx, s["host"], "nueve@r.test")
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(striker.id, 5), (s["host_owner"].id, 0)])
    cards = {c.code: c for c in event_card_service.owned(ctx, striker.id)}
    assert set(cards) == {rules.DUELO, rules.MOMENTO, rules.ROMPE_RECORDS}
    assert cards[rules.MOMENTO].label == "Manita · Águilas vs Bravos"
    assert cards[rules.DUELO].media == 50 and len(cards[rules.DUELO].attributes) == 6  # la foto de ese momento
    assert cards[rules.DUELO].facts["goals"] == 5
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(striker.id, 5), (s["host_owner"].id, 0)])
    assert len(event_card_service.owned(ctx, striker.id)) == 3  # corregir la planilla no la repite


def test_weekly_figures_once_per_edition(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 0)
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(s["host_owner"].id, 2)])
    clock.advance(timedelta(days=8))  # ya terminó la semana del partido
    assert event_periodic.run(ctx) >= 1
    assert any(c.code == rules.FIGURA_FECHA for c in event_card_service.owned(ctx, s["host_owner"].id))
    assert event_periodic.run(ctx) == 0  # volver a correrlo no otorga nada dos veces


def test_showcase_only_with_cards_you_own(ctx, clock):
    s = confirmed_match(ctx, clock, 5, 1)
    striker = add_player(ctx, s["host"], "nueve@r.test")
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(striker.id, 5), (s["host_owner"].id, 0)])
    duel = next(c for c in event_card_service.owned(ctx, striker.id) if c.code == rules.DUELO)
    shown = showcase_service.choose(ctx, striker, "EVENT", str(duel.id))
    assert shown is not None and shown.event is not None and shown.event.code == rules.DUELO
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, s["host_owner"], "EVENT", str(duel.id))  # no es suya
    with pytest.raises(DomainError):
        showcase_service.choose(ctx, striker, "TIER", "RUBI")  # especial que no ganó
    assert showcase_service.choose(ctx, striker, "TIER", "BRONCE") is not None  # su básica actual
    assert showcase_service.choose(ctx, striker, None, None) is None  # vuelve a su mejor carta


def test_season_close_gives_team_of_the_season(ctx, clock):
    from app.persistence.models_contracts import MatchContract
    from app.services import contract_service, fixture_service, season_service
    from tests.services.league_match_helpers import first_kickoff, league_with_teams, play

    s = league_with_teams(ctx)
    fixtures = fixture_service.generate(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    owners = {t.id: o for o, t in s["teams"].values()}
    a_owner, a_team = s["teams"]["a"]
    contracts = [ctx.db.get(MatchContract, f.contract_id) for f in fixtures]
    last = contracts[-1]  # como en la prueba del cierre: el último se cancela y no bloquea
    contract_service.cancel(ctx, owners[last.host_team_id], last.id, "No hubo cancha disponible")
    for contract in contracts[:-1]:
        a_hosts = contract.host_team_id == a_team.id
        play(ctx, clock, contract, [owners[contract.host_team_id], owners[contract.guest_team_id]],
             3 if a_hosts else 0, 0 if a_hosts else 3)
        if a_team.id in (contract.host_team_id, contract.guest_team_id):
            lineup_service.record(ctx, a_owner, contract.id, [(a_owner.id, 3)])  # Águilas gana 3-0 siempre
        clock.advance(timedelta(days=5))
    season_service.close(ctx, s["organizer"], s["league"].id)
    codes = {c.code for c in event_card_service.owned(ctx, a_owner.id)}
    assert rules.ONCE_TEMPORADA in codes and rules.DUELO in codes
