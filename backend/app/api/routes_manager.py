"""Rutas del modo manager: ficha, plantilla con monedas, mercado de fichajes y planilla del partido."""

from dataclasses import asdict
from typing import Annotated, Literal

from fastapi import APIRouter, Query

from app.api.dependencies import CtxDep, UserDep
from app.api.schemas_cards import ShowcaseBody, ShowcaseOut, event_out, showcase_out
from app.api.schemas_lineup import LineupBody
from app.api.schemas_manager import (
    ListingBody, MarketItemOut, PlayerCardOut, TeamManagerOut, TransferOfferBody, TransferOfferOut,
)
from app.domain.match_stats import PlayerStats
from app.persistence.models_identity import UserAccount
from app.services import (event_card_service, lineup_service, manager_queries, showcase_service,
                          transfer_listing_service, transfer_service)
from app.services.context import ServiceContext

router = APIRouter(prefix="/api/v1")


def _manager(ctx: ServiceContext, user: UserAccount, team_id: int) -> TeamManagerOut:
    return TeamManagerOut.model_validate(asdict(manager_queries.team_manager(ctx, user, team_id)))


def _offer(ctx: ServiceContext, offer_id: int) -> TransferOfferOut:
    return TransferOfferOut.model_validate(asdict(manager_queries.offer_view(ctx, offer_id)))


@router.get("/players/{user_id}/card")
def player_card(user_id: int, ctx: CtxDep, user: UserDep) -> PlayerCardOut:
    out = PlayerCardOut.model_validate(asdict(manager_queries.player_card(ctx, user, user_id)))
    owner = ctx.db.get(UserAccount, user_id)  # Sprint 36: sus cartas de evento y la que eligió mostrar
    if owner is not None:
        out.events = [event_out(v) for v in event_card_service.owned(ctx, user_id)]
        out.showcase = showcase_out(showcase_service.current(ctx, owner, out.card.prodigy_karma))
    return out


@router.post("/me/showcase")
def choose_showcase(body: ShowcaseBody, ctx: CtxDep, user: UserDep) -> ShowcaseOut | None:
    """Sprint 36: elegir la carta que se muestra (manteniéndola presionada en la ficha)."""
    return showcase_out(showcase_service.choose(ctx, user, body.kind, body.ref))


@router.get("/teams/{team_id}/manager")
def team_manager(team_id: int, ctx: CtxDep, user: UserDep) -> TeamManagerOut:
    return _manager(ctx, user, team_id)


@router.post("/teams/{team_id}/transfer-list")
def set_listed(team_id: int, body: ListingBody, ctx: CtxDep, user: UserDep) -> TeamManagerOut:
    transfer_listing_service.set_listed(ctx, user, team_id, body.user_id, body.listed)
    return _manager(ctx, user, team_id)


@router.get("/market")
def market(
    ctx: CtxDep,
    user: UserDep,
    sport: Annotated[str, Query(max_length=30)],
    city: Annotated[str | None, Query(max_length=60)] = None,
) -> list[MarketItemOut]:
    return [MarketItemOut.model_validate(asdict(v)) for v in manager_queries.market(ctx, user, sport, city)]


@router.post("/teams/{team_id}/transfer-offers", status_code=201)
def make_offer(team_id: int, body: TransferOfferBody, ctx: CtxDep, user: UserDep) -> TransferOfferOut:
    offer = transfer_service.make_offer(ctx, user, team_id, body.player_id, body.amount)
    return _offer(ctx, offer.id)


@router.get("/me/transfer-offers")
def my_offers(ctx: CtxDep, user: UserDep) -> list[TransferOfferOut]:
    return [TransferOfferOut.model_validate(asdict(v)) for v in manager_queries.my_offers(ctx, user)]


@router.post("/transfer-offers/{offer_id}/{decision}")
def decide(
    offer_id: int,
    decision: Literal["owner-accept", "owner-reject", "player-accept", "player-reject", "withdraw"],
    ctx: CtxDep,
    user: UserDep,
) -> TransferOfferOut:
    if decision.startswith("owner-"):
        transfer_service.decide_owner(ctx, user, offer_id, accept=decision == "owner-accept")
    elif decision.startswith("player-"):
        transfer_service.decide_player(ctx, user, offer_id, accept=decision == "player-accept")
    else:
        transfer_service.withdraw(ctx, user, offer_id)
    return _offer(ctx, offer_id)


@router.post("/contracts/{contract_id}/lineup")
def record_lineup(contract_id: int, body: LineupBody, ctx: CtxDep, user: UserDep) -> dict[str, object]:
    lineup_service.record(ctx, user, contract_id, [(p.user_id, p.goals) for p in body.players],
                          {p.user_id: p.kinds for p in body.players if p.kinds},
                          {p.user_id: PlayerStats(p.assists, p.saves, p.penalties_saved, p.goalkeeper)
                           for p in body.players if p.assists or p.saves or p.penalties_saved or p.goalkeeper})
    return {"contract_id": contract_id, "players": len(body.players)}
