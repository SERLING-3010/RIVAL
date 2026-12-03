"""Hazañas que dependen de una copa, una liga o del equipo (Sprint 31): se calculan aquí y se pasan a las reglas.

- Copa: solo cuenta la copa que ganó su equipo, y el jugador tuvo que estar en la planilla de todos los
  partidos de su equipo en esa copa.
- Liga: el equipo menos goleado de una liga cerrada, con el jugador en al menos el 80 % de sus partidos.
- Hierro: partidos confirmados seguidos de un mismo equipo sin faltar, contra al menos 3 rivales.
"""

from sqlalchemy import or_, select

from app.domain.feat_cards import Competitions
from app.domain.feat_rules import MIN_RIVALS, Progress
from app.domain.result_rules import ResultStatus
from app.persistence.models_contracts import MatchContract
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_league_matches import LeagueFixture
from app.persistence.models_leagues import League
from app.persistence.models_results import MatchResult
from app.services.context import ServiceContext
from app.services.feat_history import Played

IRONMAN, SEASON_SHARE = 20, 0.8


def _team_matches(ctx: ServiceContext, team_id: int) -> list[tuple[int, int]]:
    """(contrato, rival) de los partidos confirmados del equipo, en orden."""
    rows = ctx.db.execute(select(MatchContract).join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(MatchResult.status == ResultStatus.CONFIRMED,
                                 or_(MatchContract.host_team_id == team_id, MatchContract.guest_team_id == team_id))
                          .order_by(MatchResult.confirmed_at, MatchResult.id)).scalars()
    return [(c.id, c.guest_team_id if c.host_team_id == team_id else c.host_team_id) for c in rows]


def _ironman(ctx: ServiceContext, mine: dict[int, Played]) -> Progress:
    best, reached = 0, False
    for team_id in {p.team_id for p in mine.values()}:
        run: list[int] = []
        for contract_id, rival in _team_matches(ctx, team_id):
            run = [*run, rival] if contract_id in mine else []
            best = max(best, len(run))
            reached = reached or (len(run) >= IRONMAN and len(set(run[-IRONMAN:])) >= MIN_RIVALS)
    return Progress(min(best, IRONMAN), IRONMAN, reached)


def _cups(ctx: ServiceContext, mine: dict[int, Played]) -> tuple[bool, bool, set[tuple[int, int]]]:
    scorer = guardian = False
    won: set[tuple[int, int]] = set()  # (liga, equipo) de las copas ganadas donde jugó
    mine_cups = select(CupMatch.cup_id).where(CupMatch.contract_id.in_(list(mine)))
    for cup in ctx.db.scalars(select(LeagueCup).where(LeagueCup.champion_team_id.is_not(None),
                                                      LeagueCup.id.in_(mine_cups))):
        team = cup.champion_team_id
        ids = [cid for cid in ctx.db.scalars(select(CupMatch.contract_id).where(
            CupMatch.cup_id == cup.id, CupMatch.contract_id.is_not(None),
            or_(CupMatch.host_team_id == team, CupMatch.guest_team_id == team))) if cid is not None]
        games = [mine[c] for c in ids if c in mine and mine[c].team_id == team]
        if games:
            won.add((cup.league_id, team or 0))
        if ids and len(games) == len(ids):
            scorer = scorer or all(g.record.goals >= 1 for g in games)
            guardian = guardian or sum(g.record.conceded for g in games) <= 2
    return scorer, guardian, won


def _season_defense(ctx: ServiceContext, mine: dict[int, Played]) -> bool:
    mine_leagues = select(LeagueFixture.league_id).where(LeagueFixture.contract_id.in_(list(mine)))
    for league in ctx.db.scalars(select(League).where(League.closed_at.is_not(None), League.id.in_(mine_leagues))):
        rows = ctx.db.execute(select(LeagueFixture, MatchResult)
                              .join(MatchResult, MatchResult.contract_id == LeagueFixture.contract_id)
                              .where(LeagueFixture.league_id == league.id,
                                     MatchResult.status == ResultStatus.CONFIRMED)).all()
        conceded: dict[int, int] = {}
        games: dict[int, list[int]] = {}
        for fixture, result in rows:
            for team, against in ((fixture.host_team_id, result.guest_score or 0),
                                  (fixture.guest_team_id, result.host_score or 0)):
                conceded[team] = conceded.get(team, 0) + against
                games.setdefault(team, []).append(fixture.contract_id)
        if not conceded:
            continue
        fewest = min(conceded.values())
        for team, ids in games.items():
            played = sum(1 for c in ids if c in mine and mine[c].team_id == team)
            if conceded[team] == fewest and played and played >= SEASON_SHARE * len(ids):
                return True
    return False


def _double(ctx: ServiceContext, mine: dict[int, Played], cups_won: set[tuple[int, int]]) -> bool:
    for league_id, team in cups_won:
        league = ctx.db.get(League, league_id)
        if league is None or league.champion_team_id != team:
            continue
        fixtures = ctx.db.scalars(select(LeagueFixture.contract_id).where(LeagueFixture.league_id == league_id))
        if any(c in mine and mine[c].team_id == team for c in fixtures):
            return True
    return False


def competitions(ctx: ServiceContext, history: list[Played]) -> Competitions:
    mine = {p.contract_id: p for p in history}
    if not mine:
        return Competitions()
    scorer, guardian, won = _cups(ctx, mine)
    return Competitions(cup_scorer=scorer, cup_guardian=guardian, season_defense=_season_defense(ctx, mine),
                        double_champion=_double(ctx, mine, won), ironman=_ironman(ctx, mine))
