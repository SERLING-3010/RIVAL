"""Controles del partido en vivo (Sprint 39): iniciar, entretiempo, segundo tiempo y terminar.

Cada acción bloquea la fila del contrato (FOR UPDATE), así dos «Iniciar» simultáneos dejan un solo registro.
Si nadie termina el partido, se cierra solo a las 4 h del inicio en la siguiente consulta o acción.
"""

from collections.abc import Callable
from datetime import datetime

from sqlalchemy import select

from app.domain.contract_rules import ContractStatus
from app.domain.errors import ConflictError
from app.domain.live_rules import AUTO_END, LiveMode, LivePhase, auto_end_due, check_start_window, default_mode
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_live import MatchLive
from app.services.audit_service import record_event
from app.services.context import ServiceContext
from app.services.contract_queries import load_contract
from app.services.live_access import controller_side, kickoff_of, live_teams


def phase(live: MatchLive) -> LivePhase:
    if live.ended_at is not None:
        return LivePhase.ENDED
    if live.second_half_start is not None:
        return LivePhase.SECOND_HALF
    return LivePhase.HALF_TIME if live.first_half_end is not None else LivePhase.FIRST_HALF


def _audit(ctx: ServiceContext, action: str, contract_id: int, actor_id: int | None, after: dict[str, str]) -> None:
    record_event(ctx, action=action, entity="match_contract", entity_id=contract_id, initiated_by=actor_id,
                 before=None, after=after)


def get_live(ctx: ServiceContext, contract_id: int) -> MatchLive | None:
    live = ctx.db.scalar(select(MatchLive).where(MatchLive.contract_id == contract_id))
    if live is not None and live.ended_at is None and auto_end_due(live.first_half_start, ctx.clock.now()):
        # varios teléfonos consultan a la vez: se bloquea la fila y se vuelve a mirar antes de cerrar
        live = ctx.db.scalar(select(MatchLive).where(MatchLive.id == live.id).with_for_update()
                             .execution_options(populate_existing=True))
        assert live is not None
        if live.ended_at is not None:
            return live
        live.ended_at, live.auto_ended = live.first_half_start + AUTO_END, True
        ctx.db.flush()
        _audit(ctx, "LIVE_AUTO_ENDED", contract_id, None, {"ended_at": live.ended_at.isoformat()})
    return live


def _require_playable(contract: MatchContract) -> None:
    if contract.status == ContractStatus.CANCELLED:
        raise ConflictError("CONTRACT_CANCELLED", "Este partido fue cancelado.")
    if contract.signed_version_id is None:
        raise ConflictError("CONTRACT_NOT_SIGNED", "El partido en vivo es solo para partidos firmados por ambos.")


def start(ctx: ServiceContext, actor: UserAccount, contract_id: int, mode: LiveMode | None) -> MatchLive:
    contract = load_contract(ctx, contract_id, lock=True)
    live_teams(ctx, contract, actor)
    _require_playable(contract)
    existing = get_live(ctx, contract.id)
    if existing is not None:
        return existing  # un segundo «Iniciar» (doble toque, mala señal) devuelve el mismo partido
    now = ctx.clock.now()
    check_start_window(kickoff_of(ctx, contract), now)
    controller_side(ctx, contract, actor, now)
    chosen = mode or default_mode(ctx.catalog.players_per_side(contract.sport_code, contract.modality_code))
    live = MatchLive(contract_id=contract.id, mode=chosen.value, started_by=actor.id, first_half_start=now)
    ctx.db.add(live)
    ctx.db.flush()
    _audit(ctx, "LIVE_STARTED", contract.id, actor.id, {"mode": chosen.value, "at": now.isoformat()})
    return live


def control(ctx: ServiceContext, actor: UserAccount, contract_id: int,
            allow_ended: bool = False) -> tuple[MatchContract, MatchLive]:
    """Contrato bloqueado y su registro en vivo, si el actor es el planillero y el partido no terminó."""
    contract = load_contract(ctx, contract_id, lock=True)
    live_teams(ctx, contract, actor)
    live = get_live(ctx, contract.id)
    if live is None:
        raise ConflictError("LIVE_NOT_STARTED", "El partido en vivo aún no empieza.")
    if live.ended_at is not None and not allow_ended:
        raise ConflictError("LIVE_ALREADY_ENDED", "El partido en vivo ya terminó.")
    controller_side(ctx, contract, actor, ctx.clock.now(), live)
    return contract, live


def _step(ctx: ServiceContext, actor: UserAccount, contract_id: int, allowed: set[LivePhase], done: LivePhase,
          action: str, apply: Callable[[MatchLive, datetime], None]) -> MatchLive:
    contract, live = control(ctx, actor, contract_id, allow_ended=done == LivePhase.ENDED)
    if phase(live) == done:
        return live  # reintento tras perder la respuesta: el paso ya estaba hecho
    if phase(live) not in allowed:
        raise ConflictError("LIVE_WRONG_PHASE", "Ese paso no corresponde a este momento del partido.")
    now = ctx.clock.now()
    apply(live, now)
    ctx.db.flush()
    _audit(ctx, action, contract.id, actor.id, {"at": now.isoformat()})
    return live


def half_time(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> MatchLive:
    return _step(ctx, actor, contract_id, {LivePhase.FIRST_HALF}, LivePhase.HALF_TIME, "LIVE_HALF_TIME",
                 lambda live, now: setattr(live, "first_half_end", now))


def second_half(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> MatchLive:
    return _step(ctx, actor, contract_id, {LivePhase.HALF_TIME}, LivePhase.SECOND_HALF, "LIVE_SECOND_HALF",
                 lambda live, now: setattr(live, "second_half_start", now))


def end(ctx: ServiceContext, actor: UserAccount, contract_id: int) -> MatchLive:
    allowed = {LivePhase.FIRST_HALF, LivePhase.HALF_TIME, LivePhase.SECOND_HALF}
    return _step(ctx, actor, contract_id, allowed, LivePhase.ENDED, "LIVE_ENDED",
                 lambda live, now: setattr(live, "ended_at", now))
