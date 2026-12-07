"""Pendientes del usuario (Sprint 11): todo lo que espera su acción, calculado en cada consulta.

No guarda copias: cada fuente consulta el estado actual, así nada queda desactualizado. El orden
pone primero lo que tiene hora más cercana.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select

from app.domain.matchday_rules import RATING_WINDOW
from app.domain.team_rules import is_matchday_staff, resolve_admin
from app.persistence.models_identity import UserAccount
from app.persistence.models_teams import Team, TeamMembership
from app.services import (coach_guest_service, coach_rating_service, goal_claim_service, guest_service,
                          loan_queries, pending_match_sources, stat_claim_service)
from app.services import pending_live
from app.services import pending_sources as sources
from app.services.context import ServiceContext
from app.services.team_service import member_views


@dataclass(frozen=True)
class PendingItem:
    kind: str  # SIGN_CONTRACT, REPORT_RESULT, RESULT_DISPUTED, CALLUP, CONFIRM_GOAL_KINDS, TRANSFER_PLAYER, ...
    title: str
    detail: str
    target: str  # contract, team, league, venue, transfers, referee, loans, feed, offers (Sprint 25)
    target_id: int | None
    due_at: datetime | None


def _my_teams(ctx: ServiceContext, actor: UserAccount) -> tuple[list[Team], list[Team]]:
    teams = list(ctx.db.scalars(select(Team).join(TeamMembership).where(
        TeamMembership.user_id == actor.id, Team.status == "ACTIVE")))
    return teams, [t for t in teams if resolve_admin(member_views(t)) == actor.id]


def pending(ctx: ServiceContext, actor: UserAccount) -> list[PendingItem]:
    member_teams, admin_teams = _my_teams(ctx, actor)
    staff = [t.id for t in member_teams if is_matchday_staff(member_views(t), actor.id)]
    raw = (
        sources.contracts(ctx, admin_teams)
        + pending_match_sources.challenges(ctx, admin_teams)  # Sprint 25
        + pending_match_sources.offers(ctx, admin_teams)
        + sources.callups(ctx, actor)
        + sources.transfers(ctx, actor, admin_teams)
        + sources.join_requests(ctx, admin_teams)
        + sources.referee(ctx, actor)
        + sources.bookings(ctx, actor)
        + sources.leagues(ctx, actor)
        + sources.ratings(ctx, actor, member_teams)
        + pending_live.running(ctx, member_teams)  # Sprint 39
        + goal_claim_service.awaiting(ctx, staff)  # Sprint 23
        + stat_claim_service.awaiting(ctx, staff)
        + [("LOAN_PLAYER" if loan.status == "PENDING_PLAYER" else "LOAN_OWNER",
            f"Préstamo: {loan.player_name} para {loan.to_team}", "Acepta o rechaza el préstamo para un partido.",
            "loans", loan.id, loan.kickoff_at) for loan in loan_queries.awaiting_me(ctx, actor)]
        + [("GUEST_INVITE", f"Refuerzo: {g.team} te invita a un partido", "Acepta o rechaza jugar ese partido.",
            "guests", g.id, g.kickoff_at) for g in guest_service.mine(ctx, actor) if g.status == "INVITED"]
        + [("COACH_GUEST_INVITE", f"DT invitado: {g.team} te invita a dirigir un partido",
            "Acepta o rechaza dirigir ese partido.", "guests", g.id, g.kickoff_at)
           for g in coach_guest_service.mine(ctx, actor) if g.status == "INVITED"]  # Sprint 37
        + [("RATE_COACH", f"Califica a tu DT: {c.coach_name}", "Tienes 48 horas.", "coachRating", c.contract_id,
            c.kickoff_at + RATING_WINDOW) for c in coach_rating_service.pending_rows(ctx, actor)]
    )
    items = [PendingItem(*r) for r in raw]
    far = datetime.max.replace(tzinfo=ctx.clock.now().tzinfo)
    return sorted(items, key=lambda i: (i.due_at or far, i.kind, i.target_id or 0))
