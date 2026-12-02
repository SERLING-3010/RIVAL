"""Casos de Ceniza (uno que cumple y otro al que le falta un elemento), aparte por el límite de líneas."""

from app.domain.legend_record import LegendRecord
from tests.domain.legend_helpers import ev, live, many, manylive, rec
from tests.domain.prodigy_helpers import Case, pctx

F = False  # gol del rival
DEEP = (ev(F, minute=5), ev(F, minute=6), ev(F, minute=7), ev(minute=30), ev(minute=35), ev(minute=40),
        ev(minute=45))  # perdía 0-3 y gana 4-3
STOP_1 = ev(minute=25, period=1, added=2)  # descuento del primer tiempo
STOP_2 = ev(minute=50, added=1)  # descuento del segundo tiempo
HEADER = ev(minute=50, added=1, kind="CABEZA")


def phoenix(fail_at: int | None = None) -> list[LegendRecord]:
    """10 derrotas, cada una seguida del partido siguiente; en `fail_at` ese partido es empate."""
    out: list[LegendRecord] = []
    for i in range(10):
        out.append(rec(day=2 * i, rival=i % 3, result="L", scored=0, conceded=1, goals=0))
        result = "D" if i == fail_at else "W"
        out.append(rec(day=2 * i + 1, rival=(i + 1) % 3, result=result, conceded=0 if result == "W" else 2))
    return out


def attendance(missed: bool) -> tuple[list[LegendRecord], dict[int, list[int]]]:
    """40 partidos suyos con su equipo; con `missed`, el equipo jugó uno sin él en el medio."""
    records = many(40)
    ids = [r.contract_id for r in records]
    return records, {1: [*ids[:20], 9999, *ids[20:]] if missed else ids}


_PRESENT, _ABSENT = attendance(False), attendance(True)

CENIZA_CASES: list[Case] = [
    (1, pctx([rec(day=0, goals=0), rec(day=60, rival=2)]), pctx([rec(day=0, goals=0), rec(day=59, rival=2)])),
    (2, pctx(manylive(2, *DEEP)),
     pctx([*manylive(1, *DEEP), live(ev(F, minute=5), ev(F, minute=6), ev(minute=30), ev(minute=35),
                                     ev(minute=40), day=1, rival=1)])),
    (3, pctx(manylive(8, ev(F, minute=5), ev(minute=30), ev(minute=35), half_time=(0, 1))),
     pctx([*manylive(7, ev(F, minute=5), ev(minute=30), ev(minute=35), half_time=(0, 1)),
           live(ev(minute=5), ev(F, minute=10), ev(minute=30), half_time=(1, 1), day=7, rival=1)])),
    (4, pctx(manylive(3, ev(F, minute=5), ev(minute=30), ev(minute=35))),
     pctx([*manylive(2, ev(F, minute=5), ev(minute=30), ev(minute=35)),
           live(ev(F, minute=5), ev(minute=30), ev(minute=35, me=False), day=2, rival=2)])),
    (5, pctx([rec(day=i, rival=i, team_id=i + 1) for i in range(5)]),
     pctx([*[rec(day=i, rival=i, team_id=i + 1) for i in range(4)], rec(day=4, rival=4, team_id=5, goals=0)])),
    (6, pctx([rec(day=i, rival=i, opponent_neighborhood=f"B{i}") for i in range(8)]),
     pctx([*[rec(day=i, rival=i, opponent_neighborhood=f"B{i}") for i in range(7)],
           rec(day=7, rival=7, opponent_neighborhood="B0")])),
    (7, pctx(phoenix()), pctx(phoenix(fail_at=5))),
    (8, pctx([live(STOP_1, STOP_2, half_time=(1, 0))]), pctx([live(STOP_1, ev(minute=50), half_time=(1, 0))])),
    (9, pctx(manylive(3, HEADER)), pctx([*manylive(2, HEADER), live(STOP_2, day=2, rival=2)])),
    (10, pctx([rec(cup_id=1, cup_champion=True), rec(day=1, rival=2, cup_id=2, cup_champion=True)]),
     pctx([rec(cup_id=1, cup_champion=True), rec(day=1, rival=2, cup_id=2)])),
    (11, pctx(_PRESENT[0], team_matches=_PRESENT[1]), pctx(_ABSENT[0], team_matches=_ABSENT[1])),
    (12, pctx(many(20, away=True)), pctx([*many(19, away=True), rec(day=19, rival=1, away=True, result="D")])),
    (13, pctx([*many(12, stars_avg=4.0), rec(day=12), *[rec(day=13 + i, rival=i % 3, stars_avg=4.0)
                                                         for i in range(13)]]),
     pctx([*many(12, stars_avg=4.0), rec(day=12, stars_avg=3.9), *[rec(day=13 + i, rival=i % 3, stars_avg=4.0)
                                                                    for i in range(13)]])),
    (14, pctx(manylive(10, ev(F, minute=5), ev(minute=10))),
     pctx([*manylive(9, ev(F, minute=5), ev(minute=10)), live(ev(minute=10), ev(F, minute=15), day=9)])),
    (15, pctx(many(200)), pctx(many(199))),
]
