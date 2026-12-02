"""Prodigios Voltaje, Escarcha y Brasa: cada desafío se cumple con lo justo y falla si falta un elemento."""

import pytest

from app.domain import prodigies
from app.domain.legend_record import LegendRecord
from app.domain.prodigy_brasa import BRASA
from app.domain.prodigy_escarcha import ESCARCHA
from app.domain.prodigy_rules import ProdigyContext
from app.domain.prodigy_voltaje import VOLTAJE
from tests.domain.legend_helpers import ev, live, many, manylive, rec
from tests.domain.prodigy_brasa_cases import BRASA_CASES
from tests.domain.prodigy_helpers import Case, home_and_away, pctx, pmeasure

F = False  # gol del rival
STOP = ev(minute=50, added=2)  # gol mío en el descuento del segundo tiempo
LEVELS = dict(my_level_before=1000.0)
SWING = (ev(minute=5), ev(F, minute=10), ev(minute=15), ev(F, minute=20))  # dos goles míos que rompen el empate


def _cup(day: int, cup: int, goals: int = 1) -> LegendRecord:
    return rec(day=day, rival=day + 1, goals=goals, cup_id=cup, cup_round=day + 1, cup_champion=True)


VOLTAJE_CASES: list[Case] = [
    (1, pctx([live(ev(minute=1))]), pctx([live(ev(minute=2))])),
    (2, pctx([live(ev(minute=10), ev(minute=13), ev(minute=16))]),
     pctx([live(ev(minute=10), ev(minute=13), ev(minute=17))])),
    (3, pctx(many(12)), pctx([*many(11), rec(day=11, rival=2, goals=0)])),
    (4, pctx([rec(day=0, goals=20), rec(day=45, rival=2, goals=20), rec(day=90, rival=3, goals=10)]),
     pctx([rec(day=0, goals=20), rec(day=45, rival=2, goals=20), rec(day=91, rival=3, goals=10)])),
    (5, pctx(many(10, goals=2)), pctx([*many(9, goals=2), rec(day=9, rival=0, goals=1)])),
    (6, pctx([live(ev(minute=5), ev(minute=30))]), pctx([live(ev(minute=5), ev(minute=31))])),
    (7, pctx(many(5, goals=3)), pctx([*many(4, goals=3), rec(day=4, rival=1, goals=2)])),
    (8, pctx([live(ev(F, minute=5), ev(minute=10, me=False), ev(minute=11))]),
     pctx([live(ev(F, minute=5), ev(minute=10, me=False), ev(minute=12))])),
    (9, pctx(many(15)), pctx([*many(14), rec(day=14, rival=2, result="D")])),
    (10, pctx([_cup(0, 7), _cup(1, 7), _cup(2, 7), _cup(3, 7)]),
     pctx([_cup(0, 7), _cup(1, 7), _cup(2, 7), _cup(3, 8)])),
    (11, pctx(many(10, stars_avg=4.5)), pctx([*many(9, stars_avg=4.5), rec(day=9, rival=0, stars_avg=4.4)])),
    (12, pctx([rec(day=i, rival=i) for i in range(25)]),
     pctx([*[rec(day=i, rival=i) for i in range(24)], rec(day=24, rival=0)])),
    (13, pctx(many(100)), pctx([*many(99), rec(day=99, rival=0, goals=0)])),
    (14, pctx([], month_counts={"2026-01": 1, "2026-03": 2}), pctx([], month_counts={"2026-01": 1, "2026-03": 1})),
    (15, pctx([], feat_cards=10), pctx([], feat_cards=9)),
]

ESCARCHA_CASES: list[Case] = [
    (1, pctx([rec(kinds={"OLIMPICO": 1}), rec(day=1, rival=2, kinds={"OLIMPICO": 1})]),
     pctx([rec(kinds={"OLIMPICO": 1}), rec(day=1, rival=2)])),
    (2, pctx([rec(goals=2, scored=3, conceded=2, kinds={"PENAL": 2}),
              rec(day=1, rival=2, goals=2, scored=2, conceded=1, kinds={"PENAL": 2}),
              rec(day=2, rival=3, scored=1, kinds={"PENAL": 1})]),
     pctx([rec(goals=2, scored=3, conceded=2, kinds={"PENAL": 2}),
           rec(day=1, rival=2, goals=2, scored=2, conceded=0, kinds={"PENAL": 2}),
           rec(day=2, rival=3, scored=1, kinds={"PENAL": 1})])),
    (3, pctx(manylive(5, ev(F, minute=10), ev(minute=20), STOP)),
     pctx([*manylive(4, ev(F, minute=10), ev(minute=20), STOP),
           live(ev(F, minute=10), ev(minute=20), ev(minute=50), day=4, rival=1)])),
    (4, pctx(many(20, result="D")), pctx([*many(19, result="D"), rec(day=19, rival=2, result="L")])),
    (5, pctx(many(8, scored=1)), pctx([*many(7, scored=1), rec(day=7, rival=1, scored=1, goals=0)])),
    (6, pctx(manylive(2, ev(F, minute=5), ev(F, minute=6), ev(minute=30), ev(minute=35), ev(minute=40),
                      half_time=(0, 2))),
     pctx([*manylive(1, ev(F, minute=5), ev(F, minute=6), ev(minute=30), ev(minute=35), ev(minute=40),
                     half_time=(0, 2)),
           live(ev(F, minute=5), ev(minute=30), ev(minute=35), half_time=(0, 1), day=1, rival=1)])),
    (7, pctx([rec(goals=2, kinds={"TIRO_LIBRE": 2}), rec(day=1, rival=2, goals=2, kinds={"TIRO_LIBRE": 2}),
              rec(day=2, rival=3, kinds={"TIRO_LIBRE": 1})]),
     pctx([rec(goals=2, kinds={"TIRO_LIBRE": 2}), rec(day=1, rival=2, goals=2, kinds={"TIRO_LIBRE": 2}),
           rec(day=2, rival=3)])),
    (8, pctx([rec(cup_final=True, cup_champion=True), rec(day=1, rival=2, cup_final=True, cup_champion=True)]),
     pctx([rec(cup_final=True, cup_champion=True), rec(day=1, rival=2, cup_final=True)])),
    (9, pctx(many(15, scored=2, conceded=1)),
     pctx([*many(14, scored=2, conceded=1), rec(day=14, rival=2, scored=3, conceded=2)])),
    (10, pctx(many(10, opp_level_before=1200.0, **LEVELS)),
     pctx([*many(9, opp_level_before=1200.0, **LEVELS), rec(day=9, opp_level_before=1199.0, **LEVELS)])),
    (11, pctx(home_and_away()), pctx(home_and_away(home_loss_at=7))),
    (12, pctx(many(10, scored=2, conceded=1)),
     pctx([*many(9, scored=2, conceded=1), rec(day=9, rival=0, scored=2, conceded=1, goals=0)])),
    (13, pctx(manylive(5, *SWING, ev(minute=30))),
     pctx([*manylive(4, *SWING, ev(minute=30)), live(*SWING, ev(minute=30, me=False), day=4, rival=1)])),
    (14, pctx(many(20, stars_avg=4.25)), pctx([*many(19, stars_avg=4.25), rec(day=19, rival=1, stars_avg=4.2)])),
    (15, pctx(manylive(10, ev(minute=50, added=1))),
     pctx([*manylive(9, ev(minute=50, added=1)), live(ev(minute=50), day=9)])),
]


@pytest.mark.parametrize(("n", "ok", "bad"), VOLTAJE_CASES, ids=[f"voltaje_{c[0]}" for c in VOLTAJE_CASES])
def test_voltaje(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(VOLTAJE, n, ok).reached
    assert not pmeasure(VOLTAJE, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), ESCARCHA_CASES, ids=[f"escarcha_{c[0]}" for c in ESCARCHA_CASES])
def test_escarcha(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(ESCARCHA, n, ok).reached
    assert not pmeasure(ESCARCHA, n, bad).reached


@pytest.mark.parametrize(("n", "ok", "bad"), BRASA_CASES, ids=[f"brasa_{c[0]}" for c in BRASA_CASES])
def test_brasa(n: int, ok: ProdigyContext, bad: ProdigyContext) -> None:
    assert pmeasure(BRASA, n, ok).reached
    assert not pmeasure(BRASA, n, bad).reached


def test_registry_has_three_cards_with_fifteen_challenges() -> None:
    assert prodigies.CODES == ("PRODIGIO_VOLTAJE", "PRODIGIO_ESCARCHA", "PRODIGIO_BRASA")
    assert prodigies.MIN_MEDIA == {"PRODIGIO_VOLTAJE": 95, "PRODIGIO_ESCARCHA": 95, "PRODIGIO_BRASA": 96}
    lives = [{i + 1 for i, o in enumerate(card.objectives) if o.live} for card in prodigies.ALL]
    assert lives == [{1, 2, 6, 8}, {3, 6, 13, 15}, {7, 11}]
    assert all(card.positions is None and len(card.objectives) == 15 for card in prodigies.ALL)
    rows = prodigies.progress(pctx(many(3)))
    assert [card.code for card, _ in rows] == list(prodigies.CODES) and all(len(p) == 15 for _, p in rows)


def test_same_rival_does_not_complete_counts() -> None:
    assert not pmeasure(VOLTAJE, 7, pctx(many(5, rivals=1, goals=3))).reached
    assert not pmeasure(BRASA, 13, pctx(many(120, rivals=1))).reached
