"""Datos de la carta del jugador (Sprints 20 y 23): media, carta básica, especiales, valor e insignias."""

from sqlalchemy import func, select

from app.domain import attribute_rules, card_rules, special_cards
from app.domain.result_rules import ResultStatus
from app.persistence.models_contracts import MatchContract
from app.persistence.models_identity import UserAccount
from app.persistence.models_manager import MatchAppearance
from app.persistence.models_matchday import MatchCheckIn
from app.persistence.models_results import MatchResult
from app.services import (achievement_queries, attribute_service, elite99_service, elite99_unlock, feat_card_service,
                          legend_history, legend_service, prodigy_service, special_card_service)
from app.services.context import ServiceContext
from app.services.manager_views import (AttributeView, CardFaceView, FeatCardView, FeatGoalView, PlayerStats,
                                        SpecialCardView)

RECENT = 5


def face(ctx: ServiceContext, user_id: int, stats: PlayerStats) -> CardFaceView:
    rows = ctx.db.execute(select(MatchAppearance, MatchContract, MatchResult)
                          .join(MatchContract, MatchContract.id == MatchAppearance.contract_id)
                          .join(MatchResult, MatchResult.contract_id == MatchContract.id)
                          .where(MatchAppearance.user_id == user_id, MatchResult.status == ResultStatus.CONFIRMED)
                          .order_by(MatchResult.confirmed_at.desc(), MatchResult.id.desc())).all()
    recent = []
    for appearance, contract, result in rows[:RECENT]:
        mine, theirs = result.host_score or 0, result.guest_score or 0
        if appearance.team_id == contract.guest_team_id:
            mine, theirs = theirs, mine
        recent.append("W" if mine > theirs else "D" if mine == theirs else "L")
    user = ctx.db.get(UserAccount, user_id)
    position = user.position if user is not None else None
    feat_views = feat_card_service.refresh(ctx, user_id, attribute_rules.kind(position))  # Sprint 31: antes de la media
    sheet = attribute_service.sheet(ctx, user_id, position)  # Sprint 30: la media sale de los atributos
    card_media = sheet.media
    level = card_rules.tier(card_media)
    badges = [b for b in achievement_queries.for_player(ctx, user_id) if b.earned_at is not None]
    feats = special_card_service.feats(ctx, user_id, stats.goals, [a.goals for a, _c, _r in rows],
                                       any(b.code == "CUP_CHAMPION" for b in badges), card_media)
    progress = special_cards.progress(feats)
    karma = None
    unlocked = elite99_unlock.unlock(ctx, user_id, card_media)  # Cartas 99: abierta una vez, sigue aunque baje
    legend_ok = card_media >= legend_service.LEGEND_MIN_MEDIA  # bajo 85 no se gana ninguna lámina
    # Una sola vez y solo si hace falta (es costoso): lo comparten láminas, Prodigios y Cartas 99.
    base = legend_history.context(ctx, user_id) if legend_ok or unlocked is not None else None
    if base is not None and unlocked is not None:  # antes de `award`: el valor cuenta las cartas nuevas
        elite99_service.refresh(ctx, user_id, position, unlocked, base)
    if base is not None and legend_ok:
        legend_service.refresh(ctx, user_id, card_media, position, base)  # antes: el valor cuenta las láminas
        if card_media >= prodigy_service.PRODIGY_MIN_MEDIA:  # bajo 95 no se puede ganar ningún Prodigio
            page = prodigy_service.refresh(ctx, user_id, card_media, base, with_karma=False)
            karma = page.karma.side if page.karma is not None else None
    have = special_card_service.award(ctx, user_id, [p.code for p in progress if p.reached(card_media)])
    specials = [SpecialCardView(p.code, p.min_media, have.get(p.code),
                                [FeatGoalView(g.label, g.current, g.target) for g in p.goals]) for p in progress]
    return CardFaceView(
        media=card_media, tier=level.name, next_tier=level.next_name, media_to_next=level.media_to_next,
        display_tier=special_cards.best(set(have)) or level.name,
        attribute_kind=sheet.kind, calibration_left=sheet.calibration_left, feat_bonus=sheet.bonus,
        feats=[FeatCardView(f.code, f.bonus, f.goal, f.current, f.target, f.earned_at) for f in feat_views],
        attributes=[AttributeView(a.code, a.value, int(a.progress)) for a in sheet.attributes],
        market_value=card_rules.market_value(card_media, level.rank, len(have), recent), specials=specials,
        hat_tricks=sum(1 for a, _c, _r in rows if a.goals >= 3), recent=recent, badges=[b.name for b in badges],
        check_ins=ctx.db.scalar(select(func.count()).select_from(MatchCheckIn)
                                .where(MatchCheckIn.user_id == user_id)) or 0,
        prodigies=prodigy_service.earned(ctx, user_id), prodigy_karma=karma)
