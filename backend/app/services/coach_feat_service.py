"""Hazañas del DT (Sprint 34): avance, otorgamiento y lo que depende de jugadores, ligas y copas.

- Formador: jugadores de su planilla cuya media subió 5 o más entre su primer y su último partido con él
  (sin contar la ventaja de las cartas de hazaña del jugador).
- Liga: su equipo campeón y él dirigió al menos el 80 % de los partidos de liga confirmados del equipo.
- Copa: su equipo campeón y él dirigió todos los partidos de copa del equipo.
"""

from datetime import timedelta

from sqlalchemy import or_, select

from app.domain import coach_feats
from app.domain.coach_feats import CoachCompetitions
from app.domain.feat_rules import MatchRecord
from app.domain.result_rules import ResultStatus
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_league_matches import LeagueFixture
from app.persistence.models_leagues import League
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_results import MatchResult
from app.services import attribute_service, feat_card_service
from app.services.coach_history import Coached
from app.services.context import ServiceContext
from app.services.feat_card_service import FeatView

IMPROVEMENT, LEAGUE_SHARE = 5, 0.8


def records(history: list[Coached]) -> list[MatchRecord]:
    return [MatchRecord(opponent_id=h.opponent_id, result=h.match.result, goals=0, scored=h.match.scored,
                        conceded=h.match.conceded, stars={"LEA": h.match.lea_stars} if h.match.lea_stars else {},
                        checked_in=h.match.called_up and h.match.full_lineup) for h in history]


def _improved(ctx: ServiceContext, history: list[Coached]) -> int:
    spans: dict[int, list] = {}
    for h in history:
        for user_id in ctx.db.scalars(select(MatchAppearance.user_id).where(
                MatchAppearance.contract_id == h.contract_id, MatchAppearance.team_id == h.team_id)):
            span = spans.setdefault(user_id, [h.confirmed_at, h.confirmed_at])
            span[1] = h.confirmed_at
    better = 0
    for user_id, (first, last) in spans.items():
        before = attribute_service.sheet(ctx, user_id, until=first - timedelta(microseconds=1), with_bonus=False)
        after = attribute_service.sheet(ctx, user_id, until=last, with_bonus=False)
        better += after.media - before.media >= IMPROVEMENT
    return better


def _confirmed(ctx: ServiceContext, contract_ids: list[int]) -> set[int]:
    return set(ctx.db.scalars(select(MatchResult.contract_id).where(
        MatchResult.contract_id.in_(contract_ids), MatchResult.status == ResultStatus.CONFIRMED)))


def competitions(ctx: ServiceContext, history: list[Coached]) -> CoachCompetitions:
    if not history:
        return CoachCompetitions()
    mine = {(h.contract_id, h.team_id) for h in history}
    leagues_won: set[int] = set()
    for league in ctx.db.scalars(select(League).where(League.champion_team_id.is_not(None))):
        team = league.champion_team_id
        ids = list(ctx.db.scalars(select(LeagueFixture.contract_id).where(
            LeagueFixture.league_id == league.id,
            or_(LeagueFixture.host_team_id == team, LeagueFixture.guest_team_id == team))))
        played = _confirmed(ctx, ids)
        coached = sum(1 for c in played if (c, team) in mine)
        if played and coached >= LEAGUE_SHARE * len(played):
            leagues_won.add(league.id)
    cups_won: set[int] = set()
    for cup in ctx.db.scalars(select(LeagueCup).where(LeagueCup.champion_team_id.is_not(None))):
        team = cup.champion_team_id
        ids = [c for c in ctx.db.scalars(select(CupMatch.contract_id).where(
            CupMatch.cup_id == cup.id, or_(CupMatch.host_team_id == team, CupMatch.guest_team_id == team)))
            if c is not None]
        played = _confirmed(ctx, ids)
        if played and all((c, team) in mine for c in played):
            cups_won.add(cup.league_id)
    return CoachCompetitions(improved_players=_improved(ctx, history), league_champion=bool(leagues_won),
                             cup_champion=bool(cups_won), double=bool(leagues_won & cups_won))


def refresh(ctx: ServiceContext, coach_id: int, history: list[Coached]) -> list[FeatView]:
    """Las diez hazañas con su avance; otorga las recién cumplidas (quedan en `feat_card`)."""
    have = feat_card_service.owned(ctx, coach_id)
    recs, comps = records(history), competitions(ctx, history)
    views = []
    for card in coach_feats.CARDS:
        progress = card.rule(recs, comps)
        if progress.reached and card.code not in have:
            have[card.code] = feat_card_service.award(ctx, coach_id, card.code)
        current = progress.target if card.code in have else progress.current
        views.append(FeatView(card.code, card.bonus, card.goal, current, progress.target, have.get(card.code)))
    return views
