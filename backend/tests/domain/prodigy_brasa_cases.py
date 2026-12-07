"""Casos de Brasa (uno que cumple y otro al que le falta un elemento), aparte por el límite de líneas."""

from tests.domain.legend_helpers import ev, live, many, manylive, rec
from tests.domain.prodigy_helpers import Case, forge, pctx, top_scorer_months

ALL_KINDS = {"CABEZA": 1, "PENAL": 1, "TIRO_LIBRE": 1}

BRASA_CASES: list[Case] = [
    (1, pctx([rec(goals=4), rec(day=1, rival=2, goals=4), rec(day=2, rival=3, goals=5)]),
     pctx([rec(goals=4), rec(day=1, rival=2, goals=4), rec(day=2, rival=3, goals=3)])),
    (2, pctx([rec(goals=5), rec(day=1, rival=2, goals=6)]), pctx([rec(goals=5), rec(day=1, rival=2, goals=4)])),
    (3, pctx([rec(day=0, goals=12), rec(day=15, rival=2, goals=12), rec(day=30, rival=3, goals=6)]),
     pctx([rec(day=0, goals=12), rec(day=15, rival=2, goals=12), rec(day=31, rival=3, goals=6)])),
    (4, pctx(many(3, goals=3)), pctx([*many(2, goals=3), rec(day=2, rival=2, goals=2)])),
    (5, pctx(many(15)), pctx([*many(14), rec(day=14, rival=2, goals=0)])),
    (6, pctx([rec(goals=4, kinds={"CABEZA": 4}), rec(day=1, rival=2, goals=4, kinds={"CABEZA": 4}),
              rec(day=2, rival=3, goals=2, kinds={"CABEZA": 2})]),
     pctx([rec(goals=4, kinds={"CABEZA": 4}), rec(day=1, rival=2, goals=4, kinds={"CABEZA": 4}),
           rec(day=2, rival=3, goals=2, kinds={"CABEZA": 1})])),
    (7, pctx(manylive(15, ev(minute=10), ev(minute=30))),
     pctx([*manylive(14, ev(minute=10), ev(minute=30)), live(ev(minute=10), ev(minute=20), day=14)])),
    (8, pctx([rec(cup_id=4, cup_final=True, goals=3, scored=3, conceded=4, result="L")]),
     pctx([rec(cup_id=4, cup_final=True, goals=2, scored=3), rec(day=1, rival=2, goals=3, scored=3)])),
    (9, pctx([rec(scored=7, conceded=0)]), pctx([rec(scored=8, conceded=2)])),
    (10, pctx([rec(kinds=ALL_KINDS), rec(day=1, rival=2, kinds={"CHILENA": 1, "OLIMPICO": 1})]),
     pctx([rec(kinds=ALL_KINDS), rec(day=1, rival=2, kinds={"CHILENA": 1})])),
    (11, pctx([live(ev(minute=10), ev(minute=15), ev(minute=20), ev(minute=25))]),
     pctx([live(ev(minute=10), ev(minute=15), ev(minute=20), ev(minute=26))])),
    (12, top_scorer_months([1, 0, 1, 1, 0, 1]), top_scorer_months([1, 0, 1, 2, 0, 1])),
    (13, pctx(many(120)), pctx([*many(119), rec(day=119, rival=2, goals=0)])),
    (14, pctx(forge({0, 5, 10, 15, 20})), pctx(forge({0, 1, 5, 10, 15, 20}))),
    (15, pctx([], once_anio=1), pctx([])),
]
