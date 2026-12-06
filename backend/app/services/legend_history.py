"""Historial del jugador para las láminas de leyenda (Sprint 42).

Parte de los partidos confirmados con el jugador en la planilla (`feat_history.played`, en el orden de
confirmación) y agrega a cada uno la fecha pactada, el lado y el barrio del rival, la copa, si jugó como
refuerzo o préstamo, los niveles de los equipos y la línea de tiempo en vivo cuando vale. Además arma los
datos de equipo que usan algunos objetivos: sus partidos, los goles de los compañeros y los recibidos por copa.
"""

from datetime import datetime

from sqlalchemy import select

from app.domain import attribute_rules
from app.domain.legend_record import LegendRecord
from app.domain.legend_rules import LegendContext
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_match_rating import MatchRating
from app.persistence.models_teams import Team
from app.services import legend_lookups, match_rating_service
from app.services.context import ServiceContext
from app.services.feat_history import Played, played
from app.services.legend_city import CityCheck, top_flags
from app.services.legend_lookups import CupInfo
from app.services.legend_timeline import timeline


def _stars_avg(p: Played) -> float | None:
    values = list(p.record.stars.values())
    return sum(values) / len(values) if values else None


def context(ctx: ServiceContext, user_id: int) -> LegendContext:
    user = ctx.db.get(UserAccount, user_id)
    position = user.position if user is not None else None
    history = played(ctx, user_id, attribute_rules.kind(position))
    ids = [p.contract_id for p in history]
    contracts = {c.id: c for c in ctx.db.scalars(select(MatchContract).where(MatchContract.id.in_(ids)))} if ids else {}
    results = legend_lookups.confirmed(ctx, ids)
    team_ids = {p.team_id for p in history} | {p.record.opponent_id for p in history}
    teams = {t.id: t for t in ctx.db.scalars(select(Team).where(Team.id.in_(team_ids)))} if team_ids else {}
    at = legend_lookups.kickoffs(ctx, contracts.values(), results)
    levels = match_rating_service.levels(ctx, ids)
    cups = legend_lookups.cups(ctx, ids)
    guests = legend_lookups.guest_slots(ctx, user_id)
    checks = []
    for p in history:
        contract, rating = contracts[p.contract_id], levels.get(p.contract_id)
        mine, rival = teams[p.team_id], teams[p.record.opponent_id]
        if rating is not None and mine.city_key == rival.city_key:
            result = results[p.contract_id]
            assert result.confirmed_at is not None
            opp_before = rating.guest_before if contract.host_team_id == p.team_id else rating.host_before
            moment = (result.confirmed_at, result.id)
            checks.append(CityCheck(p.contract_id, mine.city_key, rival.id, opp_before, moment))
    city_top = top_flags(ctx, checks)
    records = [_record(ctx, user_id, p, contracts[p.contract_id], teams, at[p.contract_id], levels.get(p.contract_id),
                       cups.get(p.contract_id), (p.contract_id, p.team_id) in guests,
                       city_top.get(p.contract_id, False)) for p in history]
    own_teams = {p.team_id for p in history}
    conceded_keys = {(r.team_id, r.cup_id) for r in records if r.cup_id is not None}
    return LegendContext(records=records, month_awards=legend_lookups.month_awards(ctx, user_id),
                         team_matches=legend_lookups.team_matches(ctx, own_teams), position=position,
                         teammate_goals=legend_lookups.teammate_goals(ctx, own_teams, user_id),
                         cup_conceded=legend_lookups.cup_conceded(ctx, conceded_keys), now=ctx.clock.now())


def _record(ctx: ServiceContext, user_id: int, p: Played, contract: MatchContract, teams: dict[int, Team],
            played_at: datetime, rating: MatchRating | None,
            cup: CupInfo | None, as_guest: bool, city_top: bool) -> LegendRecord:
    m = p.record
    away = contract.guest_team_id == p.team_id
    mine, rival = teams[p.team_id], teams[m.opponent_id]
    my_before = opp_before = my_after = None
    if rating is not None:
        my_before, opp_before, my_after = ((rating.guest_before, rating.host_before, rating.guest_after) if away
                                           else (rating.host_before, rating.guest_before, rating.host_after))
    live = timeline(ctx, p.contract_id, p.team_id, user_id, m.goals, m.scored, m.conceded)
    return LegendRecord(
        contract_id=p.contract_id, played_at=played_at, team_id=p.team_id, opponent_id=m.opponent_id, away=away,
        opponent_neighborhood=rival.neighborhood, same_city=mine.city_key == rival.city_key, goals=m.goals,
        scored=m.scored, conceded=m.conceded, result=m.result, kinds=m.kinds, stars_avg=_stars_avg(p),
        cup_id=cup.cup_id if cup else None, cup_round=cup.round if cup else None,
        cup_final=cup.final if cup else False, cup_champion=cup is not None and cup.champion_team_id == p.team_id,
        as_guest=as_guest, my_level_before=my_before, opp_level_before=opp_before, my_level_after=my_after,
        opp_city_top=city_top, half_minutes=live.half_minutes, timeline=live.events, half_time=live.half_time,
        cup_semi=cup.semi if cup else False)
