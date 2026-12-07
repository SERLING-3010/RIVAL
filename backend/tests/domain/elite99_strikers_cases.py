"""Casos de las cartas de goleadores de la familia 99: el primer contexto cumple y al segundo le falta uno."""

from tests.domain.elite99_case_tools import Case, cups, leagues_of, rivals, short
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many, rec

STARS_9 = 4.5  # estrellas medias que valen 9 sobre 10
FINAL = dict(cup_final=True, cup_champion=True)
THREE = dict(goals=3)
TWO_PENALTIES = dict(goals=2, kinds={"PENAL": 2})
ONE_PENALTY = dict(goals=1, kinds={"PENAL": 1})
NO_GOAL = dict(goals=0)

MAGO_CASES: list[Case] = [
    (1, ectx(many(6, assists=5)), ectx(short(6, dict(assists=4), assists=5))),
    (2, ectx(many(7, goals=5)), ectx(short(7, dict(goals=4), goals=5))),
    (3, ectx([rec(kinds={"OLIMPICO": 1}), rec(day=1, rival=2, kinds={"CHILENA": 1})]),
     ectx([rec(kinds={"OLIMPICO": 1}), rec(day=1, rival=2, kinds={})])),
    (4, ectx(many(5, kinds={"TIRO_LIBRE": 1})), ectx(short(5, dict(kinds={}), kinds={"TIRO_LIBRE": 1}))),
    (5, ectx(many(12, assists=1)), ectx(short(12, dict(assists=0), assists=1))),
    (6, ectx(many(12, stars_avg=STARS_9)), ectx(short(12, dict(stars_avg=4.4), stars_avg=STARS_9))),
    (7, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (8, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (9, ectx(many(4, **TWO_PENALTIES)), ectx(short(4, ONE_PENALTY, **TWO_PENALTIES))),
    (10, ectx([], month_titles=2), ectx([], month_titles=1)),
]

FARAON_CASES: list[Case] = [
    (1, ectx(many(10, goals=5)), ectx(short(10, dict(goals=4), goals=5))),
    (2, ectx(many(7)), ectx(short(7, NO_GOAL))),
    (3, ectx(many(4, assists=5)), ectx(short(4, dict(assists=4), assists=5))),
    (4, ectx([], league_titles=leagues_of(1)), ectx([], league_titles=leagues_of(0))),
    (5, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (6, ectx([], month_titles=3), ectx([], month_titles=2)),
    (7, ectx(many(5, **TWO_PENALTIES)), ectx(short(5, ONE_PENALTY, **TWO_PENALTIES))),
    (8, ectx([], cup_top_scorer=frozenset({1})), ectx([], cup_top_scorer=frozenset())),
    (9, ectx(many(5, away=True, **THREE)), ectx(short(5, dict(away=False), away=True, **THREE))),
    (10, ectx(many(60)), ectx(short(60, dict(result="D")))),
]

RINOCERONTE_CASES: list[Case] = [
    (1, ectx(many(20, **THREE)), ectx(short(20, dict(goals=2), **THREE))),
    (2, ectx([rec(goals=2, **FINAL)]), ectx([rec(goals=1, **FINAL)])),
    (3, ectx(cups(2, 2)), ectx(cups(2, 1))),
    (4, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (5, ectx(many(5, **THREE)), ectx(short(5, dict(goals=2), **THREE))),
    (6, ectx(many(8)), ectx(short(8, NO_GOAL))),
    (7, ectx([], cup_top_scorer=frozenset({1})), ectx([], cup_top_scorer=frozenset())),
    (8, ectx([rec(cup_id=1, goals=3)]), ectx([rec(cup_id=1, goals=2)])),
    (9, ectx([], month_titles=3), ectx([], month_titles=2)),
    (10, ectx(rivals(25)), ectx(rivals(25, repeat=True))),
]

LOBO_CASES: list[Case] = [
    (1, ectx([rec(goals=5)]), ectx([rec(goals=4)])),
    (2, ectx(many(16, goals=5)), ectx(short(16, dict(goals=4), goals=5))),
    (3, ectx([], league_titles=leagues_of(4)), ectx([], league_titles=leagues_of(3))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx(many(4, goals=3, kinds={"PENAL": 3})), ectx(short(4, dict(goals=2, kinds={"PENAL": 2}), goals=3,
                                                              kinds={"PENAL": 3}))),
    (6, ectx(many(10)), ectx(short(10, NO_GOAL))),
    (7, ectx(many(10, **THREE)), ectx(short(10, dict(goals=2), **THREE))),
    (8, ectx([], cup_top_scorer=frozenset({1})), ectx([], cup_top_scorer=frozenset())),
    (9, ectx(many(10, **THREE)), ectx(short(10, dict(goals=2), **THREE))),
    (10, ectx(many(5, goals=2, kinds={"CABEZA": 2})), ectx(short(5, dict(goals=1, kinds={"CABEZA": 1}), goals=2,
                                                                kinds={"CABEZA": 2}))),
]
