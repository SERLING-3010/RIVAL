"""Próximo partido para la tarjeta de Inicio (Sprint 40).

El partido firmado y no cancelado más cercano de cualquiera de mis equipos activos. Primero el que se está
jugando en vivo; después el de hora pactada más próxima. Deja de mostrarse cuando el partido en vivo terminó,
cuando el resultado quedó confirmado o cuando pasaron más de 3 h de la hora pactada sin partido en vivo.
"""

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import or_, select

from app.domain.contract_rules import ContractStatus
from app.domain.live_rules import START_LATE
from app.domain.result_rules import ResultStatus
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_teams import Team, TeamMembership
from app.services.context import ServiceContext
from app.services.contract_queries import get_version, side_teams, terms_of
from app.services.live_service import get_live, phase
from app.services.result_queries import get_result
from app.services.team_service import summary
from app.services.team_views import TeamSummaryView

RECENT = 100  # basta con los últimos contratos de mis equipos


@dataclass(frozen=True)
class NextMatchView:
    contract_id: int
    host: TeamSummaryView
    guest: TeamSummaryView
    my_team_id: int
    kickoff_at: datetime
    place_note: str | None
    live_phase: str | None  # FIRST_HALF, HALF_TIME o SECOND_HALF si se está jugando en vivo


def for_user(ctx: ServiceContext, actor: UserAccount) -> NextMatchView | None:
    team_ids = list(ctx.db.scalars(select(Team.id).join(TeamMembership).where(
        TeamMembership.user_id == actor.id, Team.status == "ACTIVE")))
    if not team_ids:
        return None
    now, options = ctx.clock.now(), []
    for contract in ctx.db.scalars(select(MatchContract).where(
            or_(MatchContract.host_team_id.in_(team_ids), MatchContract.guest_team_id.in_(team_ids)),
            MatchContract.status != ContractStatus.CANCELLED, MatchContract.signed_version_id.is_not(None))
            .order_by(MatchContract.id.desc()).limit(RECENT)):
        result = get_result(ctx, contract.id)
        live = get_live(ctx, contract.id)
        terms = terms_of(get_version(ctx, contract.signed_version_id))
        if (result is not None and result.status == ResultStatus.CONFIRMED) or (live and live.ended_at):
            continue
        if live is None and terms.kickoff_at + START_LATE < now:
            continue
        options.append((live is None, terms.kickoff_at, contract, terms.place_note, live))
    if not options:
        return None
    _not_live, kickoff, contract, place, live = min(options, key=lambda o: (o[0], o[1]))
    teams = side_teams(ctx, contract)
    mine = contract.host_team_id if contract.host_team_id in team_ids else contract.guest_team_id
    return NextMatchView(contract_id=contract.id, host=summary(teams["HOST"]), guest=summary(teams["GUEST"]),
                         my_team_id=mine, kickoff_at=kickoff, place_note=place,
                         live_phase=phase(live).value if live else None)
