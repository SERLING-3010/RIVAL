"""Karma del jugador a partir de su historial de leyenda (cartas Prodigio).

Arma los `KarmaMatch` de cada registro con el check-in, la convocatoria aceptada a la que fue, la línea de
tiempo en vivo y las victorias previas contra el mismo rival; y cuenta las sanciones de la ventana de 30.
"""

from sqlalchemy import select

from app.domain.legend_record import LegendRecord, in_stoppage, max_deficit
from app.domain.matchday_rules import CallUpStatus
from app.domain.prodigy_karma import WINDOW, Karma, KarmaMatch, karma
from app.persistence.models_matchday import CallUp, MatchCheckIn
from app.persistence.models_moderation import Sanction
from app.services.context import ServiceContext

HAT_TRICK = 3


def _comeback(r: LegendRecord) -> bool:
    return r.timeline is not None and r.result in ("W", "D") and max_deficit(r) >= 1


def _stoppage_goal(r: LegendRecord) -> bool:
    return any(e.by_me and e.mine_team and in_stoppage(e, r) for e in r.timeline or ())


def _matches(ctx: ServiceContext, user_id: int, records: list[LegendRecord]) -> list[KarmaMatch]:
    ids = [r.contract_id for r in records]
    checked = set(ctx.db.scalars(select(MatchCheckIn.contract_id).where(
        MatchCheckIn.user_id == user_id, MatchCheckIn.contract_id.in_(ids)))) if ids else set()
    called = set(ctx.db.scalars(select(CallUp.contract_id).where(
        CallUp.user_id == user_id, CallUp.status == CallUpStatus.GOING, CallUp.contract_id.in_(ids)))) if ids else set()
    beaten: set[int] = set()
    out: list[KarmaMatch] = []
    for r in records:
        out.append(KarmaMatch(
            checked_in=r.contract_id in checked, stars_avg=r.stars_avg, as_guest=r.as_guest,
            attended_callup=r.contract_id in called, margin=r.scored - r.conceded, comeback=_comeback(r),
            stoppage_goal=_stoppage_goal(r), hat_trick=r.goals >= HAT_TRICK,
            beat_again=r.result == "W" and r.opponent_id in beaten))
        if r.result == "W":
            beaten.add(r.opponent_id)
    return out


def _sanctions(ctx: ServiceContext, user_id: int, window: list[LegendRecord]) -> int:
    """Sanciones no revocadas con fecha entre el primer y el último partido de la ventana."""
    if not window:
        return 0
    first, last = min(r.played_at for r in window), max(r.played_at for r in window)  # van por confirmación
    return len(list(ctx.db.scalars(select(Sanction.id).where(
        Sanction.user_id == user_id, Sanction.status != "REVOKED",
        Sanction.created_at >= first, Sanction.created_at <= last))))


def for_user(ctx: ServiceContext, user_id: int, records: list[LegendRecord]) -> Karma:
    """Karma actual del jugador; `records` va en orden cronológico."""
    return karma(_matches(ctx, user_id, records), _sanctions(ctx, user_id, records[-WINDOW:]))
