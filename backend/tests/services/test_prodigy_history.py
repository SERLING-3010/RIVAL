"""Contexto Prodigio: el de las leyendas más los datos de cartas y check-ins."""

from datetime import timedelta

from app.domain import legends, prodigies
from app.domain.prodigy_holograma import HOLOGRAMA
from app.domain.prodigy_rules import ProdigyContext
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard
from app.persistence.models_matchday import MatchCheckIn
from app.persistence.models_contracts import MatchContract
from app.services import cup_queries, cup_service, legend_history, lineup_service, prodigy_history
from tests.domain.prodigy_helpers import pmeasure
from tests.services.league_match_helpers import first_kickoff, league_with_teams, play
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
    assert got.once_anio == 3 and got.feat_cards == 2 and got.checked_in == {s["contract_id"]}
    assert got.legends_owned == {"LEYENDA_UNO", "LEYENDA_DOS"}
    assert got.month_counts == {"2026-10": 1, "2026-11": 1, "2025-03": 1}
    assert got.event_codes == {"JUGADOR_MES", "ONCE_ANIO"}
    assert got.jm_years == {"2026", "2025"} and got.once_years == {"2026", "2024", "2023"}


def test_empty_player(ctx, clock):
    got = prodigy_history.context(ctx, new_user(ctx, "vacio@r.test").id)
    assert (got.once_anio, got.feat_cards, got.checked_in) == (0, 0, frozenset())
    assert got.legends_owned == frozenset() and got.month_counts == {} and got.jm_years == frozenset()


def test_cup_rounds_are_the_rounds_the_team_played(ctx, clock):
    s = league_with_teams(ctx)
    cup_service.create(ctx, s["organizer"], s["league"].id, first_kickoff(ctx), 7)
    a_owner, _a_team = s["teams"]["a"]
    c_owner, c_team = s["teams"]["c"]
    semi = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[0].matches[1]
    play(ctx, clock, ctx.db.get(MatchContract, semi.contract_id), [s["teams"]["b"][0], c_owner], 0, 1)
    final = cup_queries.bracket(ctx, a_owner, s["league"].id).rounds[1].matches[0]
    clock.advance(timedelta(days=4))
    play(ctx, clock, ctx.db.get(MatchContract, final.contract_id), [a_owner, c_owner], 3, 1)
    lineup_service.record(ctx, c_owner, final.contract_id, [(c_owner.id, 1)])
    got = prodigy_history.context(ctx, c_owner.id)
    [r] = got.records
    assert got.cup_rounds == {(c_team.id, r.cup_id): frozenset({1, 2})}


def test_check_in_counts_only_once_on_the_confirmed_sheet(ctx, clock):
    """Conexión estable (Holograma 9): el check-in suma solo si el partido está en su planilla confirmada."""
    s = confirmed_match(ctx, clock, 2, 1)
    user = s["host_owner"]
    ctx.db.add(MatchCheckIn(contract_id=s["contract_id"], user_id=user.id, checked_in_at=ctx.clock.now()))
    ctx.db.flush()
    assert pmeasure(HOLOGRAMA, 9, prodigy_history.context(ctx, user.id)).current == 0  # sin planilla
    lineup_service.record(ctx, user, s["contract_id"], [(user.id, 1)])
    assert pmeasure(HOLOGRAMA, 9, prodigy_history.context(ctx, user.id)).current == 1


def test_sample_event_keys_are_ignored(ctx, clock):
    # Las cartas de muestra (dev_tools/demo_cards.py) llevan la clave «DEMO-…», que no es un período.
    uid = new_user(ctx, "muestra@r.test").id
    _event(ctx, uid, "JUGADOR_MES", "DEMO-JUGADOR_MES")
    _event(ctx, uid, "ONCE_ANIO", "DEMO-ONCE_ANIO")
    _event(ctx, uid, "JUGADOR_MES", "2026-11")
    ctx.db.commit()
    got = prodigy_history.context(ctx, uid)
    assert got.month_awards == {"2026-11"} and got.month_counts == {"2026-11": 1}
    assert got.jm_years == {"2026"} and got.once_years == frozenset() and got.once_anio == 0
    assert len(legends.progress(got)) == 8 and len(prodigies.progress(got)) == 7  # antes se caía con «DEMO»
