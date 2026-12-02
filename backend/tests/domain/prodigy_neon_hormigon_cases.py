"""Casos de Neón y Hormigón (uno que cumple y otro al que le falta un elemento), aparte por el límite de líneas."""

from datetime import timedelta

from app.domain.legend_record import LegendRecord
from tests.domain.legend_helpers import START, ev, live, many, manylive, rec
from tests.domain.prodigy_helpers import Case, pctx

F = False  # gol del rival
GIANT = dict(my_level_before=1000.0, opp_level_before=1200.0)
SMALL = dict(my_level_before=1000.0, opp_level_before=1199.0)
LOCK = (ev(minute=10), ev(F, minute=15), ev(minute=30))  # 2-1 sin goles del rival en el segundo tiempo


def kinds3(a: dict[str, int], b: dict[str, int], c: dict[str, int]) -> list[LegendRecord]:
    return [rec(goals=sum(a.values()), kinds=a), rec(day=1, rival=2, goals=sum(b.values()), kinds=b),
            rec(day=2, rival=3, goals=max(sum(c.values()), 1), kinds=c)]


def cups(n: int, won: int) -> list[LegendRecord]:
    return [rec(day=i, rival=i, cup_id=i + 1, cup_champion=i < won) for i in range(n)]


def light_month(last_day: int) -> list[LegendRecord]:
    return [rec(day=0, goals=2, kinds={"CABEZA": 1, "PENAL": 1}), rec(day=15, rival=2, kinds={"TIRO_LIBRE": 1}),
            rec(day=last_day, rival=3, goals=2, kinds={"CHILENA": 1, "OLIMPICO": 1})]


def cured(bad_at: int | None = None) -> list[LegendRecord]:
    """16 partidos en 90 días recibiendo un gol; en `bad_at` recibe 2."""
    return [rec(day=6 * i, rival=i % 3, scored=3, conceded=2 if i == bad_at else 1) for i in range(16)]


def away_run(loss_at: int | None = None) -> list[LegendRecord]:
    """20 empates de visitante intercalados con derrotas de local; opcionalmente una derrota de visitante."""
    out: list[LegendRecord] = []
    for i in range(20):
        result = "L" if i == loss_at else "D"
        out.append(rec(day=2 * i, rival=i % 3, away=True, result=result, scored=1, conceded=1 if result == "D" else 2))
        out.append(rec(day=2 * i + 1, rival=1, result="L", scored=0, conceded=1, goals=0))
    return out


NEON_CASES: list[Case] = [
    (1, pctx(kinds3({"CHILENA": 2}, {"CHILENA": 2}, {"CHILENA": 1})),
     pctx(kinds3({"CHILENA": 2}, {"CHILENA": 2}, {}))),
    (2, pctx(kinds3({"OLIMPICO": 1}, {"OLIMPICO": 1}, {"OLIMPICO": 1})),
     pctx(kinds3({"OLIMPICO": 1}, {"OLIMPICO": 1}, {}))),
    (3, pctx(kinds3({"TIRO_LIBRE": 4}, {"TIRO_LIBRE": 4}, {"TIRO_LIBRE": 2})),
     pctx(kinds3({"TIRO_LIBRE": 4}, {"TIRO_LIBRE": 4}, {"TIRO_LIBRE": 1}))),
    (4, pctx(light_month(30)), pctx(light_month(31))),
    (5, pctx([rec(goals=3, kinds={"CABEZA": 1, "PENAL": 1, "CHILENA": 1})]),
     pctx([rec(goals=3, kinds={"CABEZA": 2, "PENAL": 1})])),
    (6, pctx(many(15, stars_avg=4.5)), pctx([*many(14, stars_avg=4.5), rec(day=14, rival=2, stars_avg=4.4)])),
    (7, pctx(many(25)), pctx([*many(24), rec(day=24, rival=0, goals=0)])),
    (8, pctx(many(25)), pctx([*many(24), rec(day=24, rival=0, result="D", conceded=2)])),
    (9, pctx([], month_awards={"2026-11", "2026-12", "2027-01", "2027-02"}),
     pctx([], month_awards={"2026-11", "2026-12", "2027-02", "2027-03"})),
    (10, pctx([], once_anio=2), pctx([], once_anio=1)),
    (11, pctx(many(10, goals=3)), pctx([*many(9, goals=3), rec(day=9, rival=0, goals=2)])),
    (12, pctx([rec(day=i, rival=i) for i in range(40)]),
     pctx([*[rec(day=i, rival=i) for i in range(39)], rec(day=39, rival=0)])),
    (13, pctx([], legends_owned=frozenset({"LEYENDA_FUEGO", "LEYENDA_HIELO", "LEYENDA_RAYO"})),
     pctx([], legends_owned=frozenset({"LEYENDA_FUEGO", "LEYENDA_HIELO"}))),
    (14, pctx(cups(3, 3)), pctx(cups(3, 2))),
    (15, pctx(many(15, **GIANT)), pctx([*many(14, **GIANT), rec(day=14, rival=2, **SMALL)])),
]

HORMIGON_CASES: list[Case] = [
    (1, pctx(many(30)), pctx([*many(29), rec(day=29, rival=2, conceded=1)])),
    (2, pctx(many(12)), pctx([*many(11), rec(day=11, rival=2, conceded=1)])),
    (3, pctx(many(40, result="D", scored=1, conceded=1)),
     pctx([*many(39, result="D", scored=1, conceded=1), rec(day=39, rival=0, result="L", scored=0, conceded=1)])),
    (4, pctx(many(15, scored=1)), pctx([*many(14, scored=1), rec(day=14, rival=2, scored=2)])),
    (5, pctx([rec(cup_id=3, cup_champion=True)], cup_conceded={(1, 3): 0}),
     pctx([rec(cup_id=3, cup_champion=True)], cup_conceded={(1, 3): 1})),
    (6, pctx(cups(3, 3)), pctx(cups(3, 2))),
    (7, pctx(manylive(10, *LOCK, half_time=(1, 1))),
     pctx([*manylive(9, *LOCK, half_time=(1, 1)),
           live(ev(minute=10), ev(minute=30), ev(F, minute=35), half_time=(1, 0), day=9)])),
    (8, pctx(cured(), now=START + timedelta(days=91)), pctx(cured(bad_at=7), now=START + timedelta(days=91))),
    (9, pctx(many(10, stars_avg=4.5)), pctx([*many(9, stars_avg=4.5), rec(day=9, rival=0, stars_avg=4.4)])),
    (10, pctx(many(150)), pctx(many(149))),
    (11, pctx(many(5, **GIANT)), pctx([*many(4, **GIANT), rec(day=4, rival=1, conceded=1, scored=3, **GIANT)])),
    (12, pctx(away_run()), pctx(away_run(loss_at=10))),
    (13, pctx(many(10, **GIANT)), pctx([*many(9, **GIANT), rec(day=9, rival=0, **SMALL)])),
    (14, pctx([], legends_owned=frozenset({"LEYENDA_TITAN"})), pctx([], legends_owned=frozenset({"LEYENDA_RAYO"}))),
    (15, pctx(many(10, scored=1)), pctx([*many(9, scored=1), rec(day=9, rival=0, scored=1, goals=0)])),
]
