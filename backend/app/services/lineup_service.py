"""Planilla del partido: quién jugó y cuántos goles hizo cada uno (Sprint 7, RIV-016).

Solo con resultado confirmado. Cada equipo registra la suya; corregirla reemplaza la anterior y
queda en la auditoría con antes y después. De aquí salen las estadísticas reales de la ficha.
Sprint 23: cada gol puede llevar tipo (chilena, olímpico…); queda pendiente hasta que el rival lo
confirme. Corregir la planilla vuelve a dejar pendientes los tipos de ese equipo.
"""

from sqlalchemy import delete, select

from app.domain.errors import ConflictError
from app.domain.match_stats import PlayerStats, claims_of, validate_stats
from app.domain.manager_rules import validate_lineup
from app.domain.result_rules import ResultStatus
from app.domain.special_cards import validate_kinds
from app.persistence.models_cards import GoalClaim, StatClaim
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.services import card_awards, coach_card_service, coach_history, event_match, loan_service
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import load_contract
from app.services.matchday_staff import staff_side
from app.services.result_queries import get_result


def record(ctx: ServiceContext, actor: UserAccount, contract_id: int, entries: list[tuple[int, int]],
           kinds: dict[int, list[str]] | None = None, stats: dict[int, PlayerStats] | None = None) -> None:
    kinds = kinds or {}
    stats = stats or {}
    contract = load_contract(ctx, contract_id, lock=True)
    side, team = staff_side(ctx, contract, actor)
    result = get_result(ctx, contract.id)
    if result is None or result.status != ResultStatus.CONFIRMED or result.host_score is None:
        raise ConflictError("RESULT_NOT_CONFIRMED", "La planilla se registra cuando el resultado está confirmado.")
    score = result.host_score if side == "HOST" else result.guest_score
    members = {m.user_id for m in team.memberships} | loan_service.active_players(ctx, contract.id, team.id)
    validate_lineup(entries, team_score=score or 0, members=members)  # con préstamos activos (Sprint 13)
    goals_of = dict(entries)
    for user_id, marked in kinds.items():
        validate_kinds(goals_of.get(user_id, 0), marked)
    validate_stats(goals_of, score or 0, stats)  # antes de borrar nada
    previous = list(ctx.db.scalars(select(MatchAppearance).where(
        MatchAppearance.contract_id == contract.id, MatchAppearance.team_id == team.id)))
    before = {str(a.user_id): a.goals for a in previous} or None
    ctx.db.execute(delete(MatchAppearance).where(MatchAppearance.contract_id == contract.id,
                                                 MatchAppearance.team_id == team.id))
    now = ctx.clock.now()
    for user_id, goals in entries:
        ctx.db.add(MatchAppearance(contract_id=contract.id, team_id=team.id, user_id=user_id, goals=goals,
                                   goalkeeper=stats[user_id].goalkeeper if user_id in stats else False,
                                   recorded_by=actor.id, recorded_at=now))
    ctx.db.execute(delete(GoalClaim).where(GoalClaim.contract_id == contract.id, GoalClaim.team_id == team.id))
    for user_id, marked in kinds.items():
        for kind in marked:
            ctx.db.add(GoalClaim(contract_id=contract.id, team_id=team.id, user_id=user_id, kind=kind,
                                 status="PENDING", claimed_by=actor.id, claimed_at=now))
    ctx.db.execute(delete(StatClaim).where(StatClaim.contract_id == contract.id, StatClaim.team_id == team.id))
    for user_id, stat, amount in claims_of(stats):
        ctx.db.add(StatClaim(contract_id=contract.id, team_id=team.id, user_id=user_id, stat=stat, amount=amount,
                             status="PENDING", claimed_by=actor.id, claimed_at=now))
    ctx.db.flush()
    coach_history.mark(ctx, contract.id, team)  # Sprint 33: el DT de este partido
    coach_card_service.refresh_for(ctx, contract.id, team.id)  # Sprint 34: otorga sus hazañas
    event_match.after_lineup(ctx, contract, team.id)  # Sprint 36: cartas de evento del partido
    record_event(ctx, action="LINEUP_RECORDED", entity="match_contract", entity_id=contract.id,
                 initiated_by=actor.id, before=before,
                 after={"team_id": team.id, "players": {str(u): g for u, g in entries},
                        "goal_kinds": {str(u): k for u, k in kinds.items() if k},
                        "stats": _stats_audit(stats)})
    card_awards.refresh_players(ctx, [user_id for user_id, _goals in entries])  # Sprint 26
    card_awards.refresh_teams(ctx, [team.id])


def _stats_audit(stats: dict[int, PlayerStats]) -> dict[str, dict[str, int | bool]]:
    out: dict[str, dict[str, int | bool]] = {}
    for user_id, item in stats.items():
        fields: dict[str, int | bool] = {k: v for k, v in (("assists", item.assists), ("saves", item.saves),
                                                           ("penalties_saved", item.penalties_saved)) if v}
        if item.goalkeeper:
            fields["goalkeeper"] = True
        if fields:
            out[str(user_id)] = fields
    return out
