"""Cartas de evento que se ganan en un partido o al cerrar una temporada (Sprint 36).

- Al registrar la planilla: Duelo (el mejor de cada equipo en ese partido), Momento (manita, póker, chilena,
  olímpico o gol en la final de copa), Camino a la Copa (jugar la copa), Rompe Récords (más goles en un
  partido que nadie en su ciudad, con al menos 4) y Leyenda del Barrio (100 partidos o 3 títulos).
- Al confirmar un gol con tipo: Momento (chilena u olímpico).
- Al cerrar la temporada: Once de la Temporada (los 11 mejores de la liga) y Dupla (dos compañeros con
  10 goles o más cada uno).
"""

from sqlalchemy import func, select

from app.domain import event_rules as rules
from app.domain.result_rules import ResultStatus
from app.persistence.models_cards import GoalClaim
from app.persistence.models_contracts import MatchContract
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_identity import UserAccount
from app.persistence.models_league_matches import LeagueFixture
from app.persistence.models_leagues import League
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_results import MatchResult
from app.persistence.models_teams import Team
from app.services import event_card_service, event_history
from app.services.context import ServiceContext


def _names(ctx: ServiceContext, contract: MatchContract) -> tuple[str, str]:
    host, guest = ctx.db.get(Team, contract.host_team_id), ctx.db.get(Team, contract.guest_team_id)
    return (host.name if host else "Local"), (guest.name if guest else "Visitante")


def _cup(ctx: ServiceContext, contract_id: int) -> tuple[CupMatch | None, bool]:
    match = ctx.db.scalar(select(CupMatch).where(CupMatch.contract_id == contract_id))
    if match is None:
        return None, False
    rounds = ctx.db.execute(select(CupMatch.round, func.count()).where(CupMatch.cup_id == match.cup_id)
                            .group_by(CupMatch.round)).all()
    last = max(r for r, _n in rounds)
    return match, match.round == last and dict(rounds)[last] == 1


def moments(ctx: ServiceContext, contract: MatchContract, user_id: int, goals: int, cup_final: bool) -> None:
    kinds = set(ctx.db.scalars(select(GoalClaim.kind).where(GoalClaim.contract_id == contract.id,
                                                            GoalClaim.user_id == user_id,
                                                            GoalClaim.status == "CONFIRMED")))
    host, guest = _names(ctx, contract)
    for key, name in rules.moment_feats(goals, kinds, cup_final):
        event_card_service.award(ctx, user_id, rules.MOMENTO, f"C{contract.id}-{key}", f"{name} · {host} vs {guest}")


def _record(ctx: ServiceContext, contract: MatchContract, user_id: int, goals: int) -> None:
    user = ctx.db.get(UserAccount, user_id)
    if user is None or goals < rules.RECORD_MIN_GOALS:
        return
    previous = ctx.db.scalar(select(func.max(MatchAppearance.goals))
                             .join(UserAccount, UserAccount.id == MatchAppearance.user_id)
                             .join(MatchResult, MatchResult.contract_id == MatchAppearance.contract_id)
                             .where(UserAccount.city_key == user.city_key, MatchAppearance.contract_id != contract.id,
                                    MatchResult.status == ResultStatus.CONFIRMED)) or 0
    if goals > previous:
        event_card_service.award(ctx, user_id, rules.ROMPE_RECORDS, f"C{contract.id}",
                                 f"Récord: {goals} goles en un partido")


def _legend(ctx: ServiceContext, user_id: int) -> None:
    from app.services.manager_queries import stats_for  # evita importar en ciclo

    matches = stats_for(ctx, [user_id])[user_id].matches
    titles = 0
    for league in ctx.db.scalars(select(League).where(League.champion_team_id.is_not(None))):
        played = select(LeagueFixture.contract_id).where(LeagueFixture.league_id == league.id)
        titles += ctx.db.scalar(select(MatchAppearance.id).where(
            MatchAppearance.user_id == user_id, MatchAppearance.team_id == league.champion_team_id,
            MatchAppearance.contract_id.in_(played)).limit(1)) is not None
    if matches >= rules.LEGEND_MATCHES or titles >= rules.LEGEND_TITLES:
        user = ctx.db.get(UserAccount, user_id)
        place = user.neighborhood if user else ""
        event_card_service.award(ctx, user_id, rules.LEYENDA, "LEYENDA", f"{place} · {matches} partidos")


def after_lineup(ctx: ServiceContext, contract: MatchContract, team_id: int) -> None:
    rows = [p for p in event_history.played(ctx, contract_ids=[contract.id])
            if ctx.db.scalar(select(MatchAppearance.team_id).where(MatchAppearance.contract_id == contract.id,
                                                                   MatchAppearance.user_id == p.user_id)) == team_id]
    if not rows:
        return
    host, guest = _names(ctx, contract)
    best = max(rows, key=lambda p: (rules.match_score(p), p.goals, -p.user_id))
    event_card_service.award(ctx, best.user_id, rules.DUELO, f"C{contract.id}", f"{host} vs {guest}")
    cup_match, final = _cup(ctx, contract.id)
    for p in rows:
        moments(ctx, contract, p.user_id, p.goals, final)
        _record(ctx, contract, p.user_id, p.goals)
        _legend(ctx, p.user_id)
        if cup_match is not None:
            cup = ctx.db.get(LeagueCup, cup_match.cup_id)
            league = ctx.db.get(League, cup.league_id) if cup else None
            event_card_service.award(ctx, p.user_id, rules.CAMINO_COPA, f"CUP{cup_match.cup_id}",
                                     f"Copa {league.name if league else ''}".strip())


def after_season(ctx: ServiceContext, league: League) -> None:
    ids = list(ctx.db.scalars(select(LeagueFixture.contract_id).where(LeagueFixture.league_id == league.id)))
    rows = event_history.played(ctx, contract_ids=ids)
    for user_id in rules.ranking(rows)[: rules.TOP_ELEVEN]:
        event_card_service.award(ctx, user_id, rules.ONCE_TEMPORADA, f"L{league.id}",
                                 f"{league.name} · {league.season}")
    goals: dict[tuple[int, int], int] = {}
    for a in ctx.db.scalars(select(MatchAppearance).where(MatchAppearance.contract_id.in_(ids))):
        goals[(a.team_id, a.user_id)] = goals.get((a.team_id, a.user_id), 0) + a.goals
    scorers = [(t, u, g) for (t, u), g in goals.items() if g >= rules.DUPLA_GOALS]
    for team, user_id, g in scorers:
        for other_team, partner, pg in scorers:
            if other_team == team and partner != user_id:
                name = ctx.db.get(UserAccount, partner)
                event_card_service.award(ctx, user_id, rules.DUPLA, f"L{league.id}-{partner}",
                                         f"Con {name.display_name if name else ''} · {g} + {pg} goles")
