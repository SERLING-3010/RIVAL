"""Carta del DT y su calificación (Sprint 33)."""

import pytest

from app.domain.coach_rules import CODES, CoachMatch, match_deltas
from app.domain.errors import ConflictError, DomainError, NotFoundError
from app.domain.roles import UserRole
from app.persistence.models_teams import TeamMembership
from app.services import coach_card_service, coach_rating_service, lineup_service, pending_service
from tests.services.manager_helpers import add_player, confirmed_match
from tests.services.test_team_service import new_user


def test_coach_deltas_follow_the_facts():
    match = CoachMatch(result="W", scored=3, conceded=0, team_stars=4.2, lea_stars=5, called_up=True,
                       full_lineup=True, checked_in=True)
    assert match_deltas(match) == [8, 8, 8, 8, 16, 8]
    bad = CoachMatch(result="L", scored=0, conceded=4, team_stars=None, lea_stars=None, called_up=False,
                     full_lineup=False, checked_in=False)
    assert match_deltas(bad) == [-4, -4, -4, 0, 0, -4]


def test_coach_card_comes_from_matches_he_coached(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    coach = new_user(ctx, "dt@r.test", role=UserRole.COACH)
    s["host"].memberships.append(TeamMembership(user_id=coach.id, role="COACH", joined_at=ctx.clock.now()))
    striker = add_player(ctx, s["host"], "nueve@r.test")
    ctx.db.flush()
    lineup_service.record(ctx, s["host_owner"], s["contract_id"], [(striker.id, 2), (s["host_owner"].id, 0)])
    card = coach_card_service.card(ctx, coach.id)
    assert (card.matches, card.wins, card.titles, card.teams, card.calibration_left) == (1, 1, 0, ["Águilas"], 4)
    # Victoria +8, 2 goles +4, 1 recibido +4, sin estrellas 0, sin calificación 0, sin organización −4; × 3.
    assert [(a.code, a.value, a.progress) for a in card.attributes] == [
        ("WIN", 50, 24), ("ATK", 50, 12), ("DEF", 50, 12), ("DEV", 50, 0), ("LEA", 50, 0), ("ORG", 49, 88)]
    assert (card.media, card.tier) == (50, "BRONCE")
    assert (len(card.feats), card.feat_bonus) == (10, 0)  # Sprint 34: hazañas del DT, ninguna ganada aún
    assert next(f for f in card.feats if f.code == "DT_MURO").current == 0  # recibió un gol
    rater = next(p for p in (striker, s["host_owner"]) if coach_rating_service.to_rate(ctx, p, s["contract_id"]))
    assert [i.kind for i in pending_service.pending(ctx, rater) if i.kind == "RATE_COACH"] == ["RATE_COACH"]
    with pytest.raises(DomainError):
        coach_rating_service.rate(ctx, rater, s["contract_id"], 6)
    other = s["host_owner"] if rater is striker else striker
    with pytest.raises(DomainError):  # solo el sorteado
        coach_rating_service.rate(ctx, other, s["contract_id"], 5)
    coach_rating_service.rate(ctx, rater, s["contract_id"], 5)
    with pytest.raises(ConflictError):
        coach_rating_service.rate(ctx, rater, s["contract_id"], 5)
    card = coach_card_service.card(ctx, coach.id)
    assert (card.attributes[4].progress, card.rating_average, card.rating_votes) == (48, 10.0, 1)  # +16 × 3


def test_player_is_not_a_coach(ctx):
    with pytest.raises(NotFoundError):
        coach_card_service.card(ctx, new_user(ctx, "solo@r.test").id)
    assert len(CODES) == 6
