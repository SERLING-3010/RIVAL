from datetime import timedelta

from app.persistence.models_audit import AuditEvent
from app.persistence.models_cards import FeatCard
from app.persistence.models_contracts import MatchContract
from app.services import cup_queries, cup_service, lineup_service, manager_queries
from tests.services.league_match_helpers import first_kickoff, league_with_teams, play


def test_card_face_comes_from_real_matches(ctx, clock):
    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    a_owner, _a = s["teams"]["a"]
    c_owner, _c = s["teams"]["c"]
    semi = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [s["teams"]["b"][0], c_owner], 0, 1)
    final = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[1].matches[0]
    clock.advance(timedelta(days=4))
    play(ctx, clock, ctx.db.get(MatchContract, final.contract_id), [a_owner, c_owner], 3, 1)
    lineup_service.record(ctx, a_owner, final.contract_id, [(a_owner.id, 3)])
    card = manager_queries.player_card(ctx, c_owner, a_owner.id).card
    # Sprint 30: la media sale de los atributos. Empieza en 50; la victoria suma 4 % × 3 (calibración).
    # Sprint 31: ganó la copa marcando en todos sus partidos de copa → «Goleador de Copa», +2 a todo.
    assert (card.media, card.tier, card.next_tier, card.media_to_next, card.display_tier) ==         (52, "BRONCE", "PLATA", 13, "BRONCE")
    assert [(a.code, a.value, a.progress) for a in card.attributes][:2] == [("SPD", 52, 12), ("FIN", 52, 12)]
    assert (card.attribute_kind, card.calibration_left, card.feat_bonus) == ("FWD", 4, 2)  # "Delantero"
    assert [f.code for f in card.feats if f.earned_at] == ["GOLEADOR_COPA"]
    manager_queries.player_card(ctx, c_owner, a_owner.id)  # volver a verla no la otorga dos veces
    earned = ctx.db.query(AuditEvent).filter(AuditEvent.action == "FEAT_CARD_EARNED").all()
    assert len(earned) == 1 and ctx.db.query(FeatCard).count() == 1
    assert card.market_value == 270  # 52 × 5 + 10 por la victoria
    assert len(card.specials) == 15 and all(sp.earned_at is None for sp in card.specials)
    assert [(g.current, g.target) for g in card.specials[0].goals] == [(3, 10)]  # Rubí: 3 de 10 goles
    assert (card.hat_tricks, card.recent) == (1, ["W"])
    assert {"Debut", "Triplete", "Campeón de copa"} <= set(card.badges)
    empty = manager_queries.player_card(ctx, a_owner, s["referee"].id).card
    assert (empty.media, empty.recent, empty.badges) == (50, [], [])


def test_who_already_played_keeps_the_media_they_had(ctx, clock):
    """Sprint 30: con `attribute_baseline`, los partidos anteriores dan la media vieja y desde ahí se suma."""
    from app.persistence.models_attributes import AttributeBaseline

    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    a_owner, _a = s["teams"]["a"]
    c_owner, _c = s["teams"]["c"]
    semi = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [s["teams"]["b"][0], c_owner], 0, 1)
    lineup_service.record(ctx, c_owner, semi.contract_id, [(c_owner.id, 1)])
    clock.advance(timedelta(hours=1))
    ctx.db.add(AttributeBaseline(user_id=c_owner.id, since=clock.now()))
    ctx.db.flush()
    card = manager_queries.player_card(ctx, a_owner, c_owner.id).card
    assert card.media == 71 and card.calibration_left == 0  # fórmula anterior: 40 + 16,5 + 0,3 + 10 + 4 = 70,8
    assert {a.value for a in card.attributes} == {71}
