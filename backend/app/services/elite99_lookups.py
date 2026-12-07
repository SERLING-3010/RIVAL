"""Consultas de la familia 99 (Tarea 6): ligas ganadas, goleador de copa y victorias contra el líder.

Todas parten de los registros desde la apertura (`since`) y hacen un número fijo de consultas, sin importar
cuántos partidos tenga el jugador.
"""

from datetime import datetime

from sqlalchemy import func, select

from app.domain.legend_record import LegendRecord
from app.domain.result_rules import ResultStatus
from app.domain.standings_rules import MatchScore, standings
from app.persistence.models_contracts import MatchContract
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_league_matches import LeagueFixture
from app.persistence.models_leagues import League, LeagueTeam
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_results import MatchResult
from app.persistence.models_teams import Team
from app.services import legend_lookups
from app.services.context import ServiceContext

APPROVED = "APPROVED"


def league_titles(ctx: ServiceContext, records: list[LegendRecord]) -> frozenset[int]:
    """Ligas cerradas cuyo campeón fue su equipo en un partido de calendario jugado desde la apertura."""
    team_of = {r.contract_id: r.team_id for r in records}
    if not team_of:
        return frozenset()
    rows = ctx.db.execute(select(LeagueFixture.contract_id, League.id, League.champion_team_id)
                          .join(League, League.id == LeagueFixture.league_id)
                          .where(LeagueFixture.contract_id.in_(team_of), League.closed_at.is_not(None))).all()
    return frozenset(league_id for contract_id, league_id, champion in rows if champion == team_of[contract_id])


def cup_top_scorer(ctx: ServiceContext, user_id: int, records: list[LegendRecord]) -> frozenset[int]:
    """Copas terminadas (con campeón) que jugó desde la apertura y en las que es el único máximo goleador."""
    cup_ids = {r.cup_id for r in records if r.cup_id is not None}
    if not cup_ids:
        return frozenset()
    finished = set(ctx.db.scalars(select(LeagueCup.id).where(LeagueCup.id.in_(cup_ids),
                                                             LeagueCup.champion_team_id.is_not(None))))
    if not finished:
        return frozenset()
    rows = ctx.db.execute(select(CupMatch.cup_id, MatchAppearance.user_id, func.sum(MatchAppearance.goals))
                          .join(MatchAppearance, MatchAppearance.contract_id == CupMatch.contract_id)
                          .join(MatchResult, MatchResult.contract_id == CupMatch.contract_id)
                          .where(CupMatch.cup_id.in_(finished), MatchResult.status == ResultStatus.CONFIRMED)
                          .group_by(CupMatch.cup_id, MatchAppearance.user_id)).all()
    goals: dict[int, dict[int, int]] = {}
    for cup_id, scorer, total in rows:
        goals.setdefault(cup_id, {})[scorer] = int(total or 0)
    out = set()
    for cup_id, per_user in goals.items():
        mine = per_user.get(user_id, 0)
        if mine >= 1 and all(total < mine for other, total in per_user.items() if other != user_id):
            out.add(cup_id)
    return frozenset(out)


def _league_scores(ctx: ServiceContext, league_ids: set[int]) -> dict[int, list[tuple[datetime, MatchScore]]]:
    """Por liga, sus partidos de calendario confirmados con la hora pactada de cada uno."""
    rows = ctx.db.execute(select(LeagueFixture.league_id, MatchContract, MatchResult)
                          .join(MatchContract, MatchContract.id == LeagueFixture.contract_id)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(LeagueFixture.league_id.in_(league_ids),
                                 MatchResult.status == ResultStatus.CONFIRMED)).all()
    at = legend_lookups.kickoffs(ctx, [c for _l, c, _r in rows], {c.id: r for _l, c, r in rows})
    out: dict[int, list[tuple[datetime, MatchScore]]] = {league_id: [] for league_id in league_ids}
    for league_id, c, r in rows:
        score = MatchScore(c.host_team_id, c.guest_team_id, r.host_score or 0, r.guest_score or 0)
        out[league_id].append((at[c.id], score))
    return out


def _names(ctx: ServiceContext, league_ids: set[int]) -> dict[int, dict[int, str]]:
    """Por liga, los equipos aprobados con su nombre (desempatan la tabla igual que en la liga)."""
    rows = ctx.db.execute(select(LeagueTeam.league_id, Team.id, Team.name)
                          .join(Team, Team.id == LeagueTeam.team_id)
                          .where(LeagueTeam.league_id.in_(league_ids), LeagueTeam.status == APPROVED)).all()
    out: dict[int, dict[int, str]] = {league_id: {} for league_id in league_ids}
    for league_id, team_id, name in rows:
        out[league_id][team_id] = name
    return out


def vs_leader(ctx: ServiceContext, records: list[LegendRecord]) -> frozenset[int]:
    """Partidos de calendario en que el rival era el primero de la tabla armada con los partidos de esa liga
    confirmados y jugados antes de la hora pactada. Sin partidos previos no hay líder."""
    by_contract = {r.contract_id: r for r in records}
    if not by_contract:
        return frozenset()
    league_of = dict(ctx.db.execute(select(LeagueFixture.contract_id, LeagueFixture.league_id)
                                    .where(LeagueFixture.contract_id.in_(by_contract))).tuples().all())
    if not league_of:
        return frozenset()
    leagues = set(league_of.values())
    scores, names = _league_scores(ctx, leagues), _names(ctx, leagues)
    out = set()
    for contract_id, league_id in league_of.items():
        r = by_contract[contract_id]
        before = [score for at, score in scores[league_id] if at < r.played_at]
        if before and standings(names[league_id], before)[0].team_id == r.opponent_id:
            out.add(contract_id)
    return frozenset(out)
