"""Carta del DT (Sprint 33): atributos, media, nivel y hechos de los partidos que dirigió.

Como los atributos del jugador (Sprint 30), no se guardan: se recalculan repasando sus partidos en
orden. Arranca en 50 y calibra en los primeros 5 partidos dirigidos.
"""

from dataclasses import dataclass

from sqlalchemy import select

from app.domain import attribute_rules, card_rules, coach_rules
from app.domain.attribute_rules import Attribute
from app.domain.errors import NotFoundError
from app.domain.roles import TeamRole, UserRole
from app.persistence.models_cup import CupMatch, LeagueCup
from app.persistence.models_identity import UserAccount
from app.persistence.models_league_matches import LeagueFixture
from app.persistence.models_leagues import League
from app.persistence.models_teams import Team, TeamMembership
from app.services import coach_history
from app.services.context import ServiceContext
from app.services.manager_views import AttributeView


@dataclass(frozen=True)
class CoachCardView:
    user_id: int
    display_name: str
    formation: str | None
    style: str | None
    teams: list[str]  # equipos que dirige hoy
    media: int
    tier: str
    attributes: list[AttributeView]
    calibration_left: int
    matches: int
    wins: int
    draws: int
    losses: int
    titles: int  # ligas y copas ganadas dirigiendo
    rating_average: float | None  # liderazgo: estrellas de sus jugadores × 2, de 1 a 10
    rating_votes: int


def _titles(ctx: ServiceContext, history: list[coach_history.Coached]) -> int:
    mine = {(h.contract_id, h.team_id) for h in history}
    contracts = {c for c, _t in mine}
    titles = 0
    for league in ctx.db.scalars(select(League).where(League.champion_team_id.is_not(None))):
        fixtures = ctx.db.scalars(select(LeagueFixture.contract_id).where(LeagueFixture.league_id == league.id))
        titles += any((c, league.champion_team_id) in mine for c in fixtures)
    for cup in ctx.db.scalars(select(LeagueCup).where(LeagueCup.champion_team_id.is_not(None))):
        games = ctx.db.scalars(select(CupMatch.contract_id).where(CupMatch.cup_id == cup.id,
                                                                  CupMatch.contract_id.in_(contracts)))
        titles += any((c, cup.champion_team_id) in mine for c in games)
    return titles


def card(ctx: ServiceContext, user_id: int) -> CoachCardView:
    user = ctx.db.get(UserAccount, user_id)
    if user is None or not any(r.role == UserRole.COACH for r in user.roles):
        raise NotFoundError("COACH_NOT_FOUND", "Ese DT no existe.")
    history = coach_history.coached(ctx, user_id)
    attrs = [Attribute(c, attribute_rules.START, 0.0) for c in coach_rules.CODES]
    calibration = attribute_rules.CALIBRATION_MATCHES
    for i, h in enumerate(history):
        before = coach_rules.media(attrs)  # con media alta cuesta más subir (Sprint 30)
        attrs = [attribute_rules.step(a, d, i < calibration, before)
                 for a, d in zip(attrs, coach_rules.match_deltas(h.match), strict=True)]
    card_media = coach_rules.media(attrs)
    stars = [h.match.lea_stars for h in history if h.match.lea_stars]
    teams = ctx.db.scalars(select(Team.name).join(TeamMembership, TeamMembership.team_id == Team.id).where(
        TeamMembership.user_id == user_id, TeamMembership.role == TeamRole.COACH, Team.status == "ACTIVE"))
    return CoachCardView(
        user_id=user.id, display_name=user.display_name, formation=user.coach_formation, style=user.coach_style,
        teams=sorted(teams), media=card_media, tier=card_rules.tier(card_media).name,
        attributes=[AttributeView(a.code, a.value, int(a.progress)) for a in attrs],
        calibration_left=max(calibration - len(history), 0), matches=len(history),
        wins=sum(h.match.result == "W" for h in history), draws=sum(h.match.result == "D" for h in history),
        losses=sum(h.match.result == "L" for h in history), titles=_titles(ctx, history),
        rating_average=round(sum(stars) / len(stars) * 2, 1) if stars else None, rating_votes=len(stars))
