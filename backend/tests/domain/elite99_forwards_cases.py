"""Casos de las cartas de delanteros de la familia 99: el primer contexto cumple y al segundo le falta uno."""

from tests.domain.elite99_case_tools import Case, cups, leagues_of, rivals, short
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many, rec

STARS_9 = 4.5  # estrellas medias que valen 9 sobre 10
THREE = dict(goals=3)
THREE_HEADERS = dict(goals=3, kinds={"CABEZA": 3})
TWO_FREE_KICKS = dict(goals=2, kinds={"TIRO_LIBRE": 2})
THREE_PENALTIES = dict(goals=3, kinds={"PENAL": 3})
NO_GOAL = dict(goals=0)

CABRA_CASES: list[Case] = [
    (1, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (2, ectx(cups(3, 3)), ectx(cups(3, 2))),
    (3, ectx(many(20, **THREE)), ectx(short(20, dict(goals=2), **THREE))),
    (4, ectx(many(4, **THREE_HEADERS)), ectx(short(4, dict(goals=2, kinds={"CABEZA": 2}), **THREE_HEADERS))),
    (5, ectx(many(3, **TWO_FREE_KICKS)), ectx(short(3, dict(goals=1, kinds={"TIRO_LIBRE": 1}), **TWO_FREE_KICKS))),
    (6, ectx(many(4, **THREE_PENALTIES)), ectx(short(4, dict(goals=2, kinds={"PENAL": 2}), **THREE_PENALTIES))),
    (7, ectx(many(3, cup_final=True)), ectx(short(3, NO_GOAL, cup_final=True))),
    (8, ectx(many(6, **THREE)), ectx(short(6, dict(goals=2), **THREE))),
    (9, ectx(many(10)), ectx(short(10, NO_GOAL))),
    (10, ectx([], month_titles=3), ectx([], month_titles=2)),
]

ALIEN_CASES: list[Case] = [
    (1, ectx(many(10, goals=5)), ectx(short(10, dict(goals=4), goals=5))),
    (2, ectx(many(7, assists=5)), ectx(short(7, dict(assists=4), assists=5))),
    (3, ectx([], month_titles=5), ectx([], month_titles=4)),
    (4, ectx([], league_titles=leagues_of(4)), ectx([], league_titles=leagues_of(3))),
    (5, ectx(cups(2, 2)), ectx(cups(2, 1))),
    (6, ectx(many(15, assists=1)), ectx(short(15, dict(assists=0), assists=1))),
    (7, ectx(many(3, **TWO_FREE_KICKS)), ectx(short(3, dict(goals=1, kinds={"TIRO_LIBRE": 1}), **TWO_FREE_KICKS))),
    (8, ectx(many(4, **THREE)), ectx(short(4, dict(goals=2), **THREE))),
    (9, ectx(many(15, stars_avg=STARS_9)), ectx(short(15, dict(stars_avg=4.4), stars_avg=STARS_9))),
    (10, ectx(rivals(25)), ectx(rivals(25, repeat=True))),
]

ANDROIDE_CASES: list[Case] = [
    (1, ectx(many(14, goals=5)), ectx(short(14, dict(goals=4), goals=5))),
    (2, ectx(many(8, **THREE)), ectx(short(8, dict(goals=2), **THREE))),
    (3, ectx(many(2, goals=4)), ectx(short(2, dict(goals=3), goals=4))),
    (4, ectx(many(5, goals=2)), ectx(short(5, dict(goals=1), goals=2))),
    (5, ectx(many(8)), ectx(short(8, NO_GOAL))),
    (6, ectx(many(6, goals=2)), ectx(short(6, dict(goals=1), goals=2))),
    (7, ectx([], cup_top_scorer=frozenset({1})), ectx([], cup_top_scorer=frozenset())),
    (8, ectx([], league_titles=leagues_of(1)), ectx([], league_titles=leagues_of(0))),
    (9, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (10, ectx(many(5, **THREE_HEADERS)), ectx(short(5, dict(goals=2, kinds={"CABEZA": 2}), **THREE_HEADERS))),
]

TORTUGA_CASES: list[Case] = [
    (1, ectx([rec(cup_final=True, goals=3)]), ectx([rec(cup_final=True, goals=2)])),
    (2, ectx(many(10, goals=5)), ectx(short(10, dict(goals=4), goals=5))),
    (3, ectx([], league_titles=leagues_of(2)), ectx([], league_titles=leagues_of(1))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx(many(5, assists=3)), ectx(short(5, dict(assists=2), assists=3))),
    (6, ectx(many(6)), ectx(short(6, NO_GOAL))),
    (7, ectx(many(5, away=True, **THREE)), ectx(short(5, dict(away=False), away=True, **THREE))),
    (8, ectx([], month_titles=2), ectx([], month_titles=1)),
    (9, ectx(rivals(20)), ectx(rivals(20, repeat=True))),
    (10, ectx(many(4, **THREE)), ectx(short(4, dict(goals=2), **THREE))),
]
