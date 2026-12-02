"""Contexto Prodigio: el de las leyendas más los datos de cartas y check-ins."""

from app.domain.prodigy_rules import ProdigyContext
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard
from app.persistence.models_matchday import MatchCheckIn
from app.services import legend_history, prodigy_history
from tests.services.manager_helpers import confirmed_match
from tests.services.test_team_service import new_user


def _event(ctx, user_id, code, key):
    ctx.db.add(EventCard(user_id=user_id, code=code, period_key=key, label=key, city="x", media=80,
                         snapshot={}, earned_at=ctx.clock.now()))


def test_keeps_legend_records_and_fills_new_fields(ctx, clock):
    s = confirmed_match(ctx, clock, 2, 1)
    uid, now = s["guest_owner"].id, ctx.clock.now()
    ctx.db.add_all([FeatCard(user_id=uid, code="A", earned_at=now), FeatCard(user_id=uid, code="B", earned_at=now),
                    SpecialCard(user_id=uid, code="LEYENDA_UNO", earned_at=now),
                    SpecialCard(user_id=uid, code="LEYENDA_DOS", earned_at=now),
                    SpecialCard(user_id=uid, code="ORO", earned_at=now),
                    MatchCheckIn(contract_id=s["contract_id"], user_id=uid, checked_in_at=now)])
    for key in ("2026-10", "2026-11", "2025-03"):
        _event(ctx, uid, "JUGADOR_MES", key)
    for key in ("2026", "2024"):
        _event(ctx, uid, "ONCE_ANIO", key)
    _event(ctx, uid, "ONCE_ANIO", "2023")
    ctx.db.commit()
    legend = legend_history.context(ctx, uid)
    got = prodigy_history.context(ctx, uid)
    assert isinstance(got, ProdigyContext)
    assert got.records == legend.records and got.team_matches == legend.team_matches
    assert got.month_awards == {"2026-10", "2026-11", "2025-03"}
    assert got.once_anio == 3 and got.feat_cards == 2 and got.check_ins == 1
    assert got.legends_owned == {"LEYENDA_UNO", "LEYENDA_DOS"}
    assert got.month_counts == {"2026-10": 1, "2026-11": 1, "2025-03": 1}
    assert got.event_codes == {"JUGADOR_MES", "ONCE_ANIO"}
    assert got.jm_years == {"2026", "2025"} and got.once_years == {"2026", "2024", "2023"}


def test_empty_player(ctx, clock):
    got = prodigy_history.context(ctx, new_user(ctx, "vacio@r.test").id)
    assert (got.once_anio, got.feat_cards, got.check_ins) == (0, 0, 0)
    assert got.legends_owned == frozenset() and got.month_counts == {} and got.jm_years == frozenset()

