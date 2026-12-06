"""Casos de las cartas de defensas de la familia 99: el primer contexto cumple y al segundo le falta uno."""

from tests.domain.elite99_case_tools import Case, contracts, cups, leagues_of, short
from tests.domain.elite99_testing import ectx
from tests.domain.legend_helpers import many, rec

FINAL = dict(cup_final=True, cup_champion=True)
DRAW = dict(result="D")
STARS_85, STARS_8 = 4.25, 4.0  # estrellas medias que valen 8,5 y 8 sobre 10
HEADERS = dict(goals=2, kinds={"CABEZA": 2})
FREE_KICKS = dict(goals=2, kinds={"TIRO_LIBRE": 2})
ONE_HEADER = dict(kinds={"CABEZA": 1})

GLADIADOR_CASES: list[Case] = [
    (1, ectx(many(5, **HEADERS)), ectx(short(5, dict(goals=1, kinds={"CABEZA": 1}), **HEADERS))),
    (2, ectx([rec(cup_final=True), rec(day=1, rival=2, cup_final=True)]),
     ectx([rec(cup_final=True), rec(day=1, rival=2, cup_final=True, goals=0)])),
    (3, ectx(cups(4, 4)), ectx(cups(4, 3))),
    (4, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (5, ectx(many(5, kinds={"PENAL": 1})), ectx(short(5, dict(kinds={}), kinds={"PENAL": 1}))),
    (6, ectx(many(20)), ectx(short(20, dict(conceded=1)))),
    (7, ectx([rec(kinds={"CABEZA": 1}, **FINAL)]), ectx([rec(**FINAL)])),
    (8, ectx(many(15)), ectx(short(15, dict(goals=0)))),
    (9, ectx(many(50)), ectx(short(50, DRAW))),
    (10, ectx(many(15, stars_avg=STARS_85)), ectx(short(15, dict(stars_avg=4.2), stars_avg=STARS_85))),
]

_LEADER_WINS = many(3)

COLOSO_CASES: list[Case] = [
    (1, ectx(many(25)), ectx(short(25, dict(conceded=1)))),
    (2, ectx(many(20, **DRAW)), ectx(short(20, dict(result="L"), **DRAW))),
    (3, ectx([], league_titles=leagues_of(1)), ectx([], league_titles=leagues_of(0))),
    (4, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (5, ectx(many(20, stars_avg=STARS_85)), ectx(short(20, dict(stars_avg=4.2), stars_avg=STARS_85))),
    (6, ectx(many(4, **HEADERS)), ectx(short(4, dict(goals=1, kinds={"CABEZA": 1}), **HEADERS))),
    (7, ectx(many(5)), ectx(short(5, dict(conceded=1)))),
    (8, ectx(many(40)), ectx(short(40, DRAW))),
    (9, ectx(many(70)), ectx(many(69))),
    (10, ectx(_LEADER_WINS, vs_leader=frozenset(contracts(_LEADER_WINS))),
     ectx(_LEADER_WINS, vs_leader=frozenset(contracts(_LEADER_WINS[:2])))),
]

_SQUAD = many(15)

LEON_CASES: list[Case] = [
    (1, ectx(many(30)), ectx(short(30, dict(conceded=1)))),
    (2, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (3, ectx(cups(1, 1)), ectx(cups(1, 0))),
    (4, ectx(many(5, **ONE_HEADER)), ectx(short(5, dict(kinds={}), **ONE_HEADER))),
    (5, ectx(many(100)), ectx(many(99))),
    (6, ectx(_SQUAD, team_matches={1: contracts(_SQUAD)}),
     ectx(_SQUAD[:14], team_matches={1: contracts(_SQUAD[:14])})),
    (7, ectx([rec(cup_final=True)]), ectx([rec(cup_final=True, goals=0)])),
    (8, ectx(many(60)), ectx(short(60, DRAW))),
    (9, ectx(many(25, stars_avg=STARS_8)), ectx(short(25, dict(stars_avg=3.9), stars_avg=STARS_8))),
    (10, ectx([rec(**FINAL)]), ectx([rec(conceded=1, **FINAL)])),
]

CANON_CASES: list[Case] = [
    (1, ectx(many(4, **FREE_KICKS)), ectx(short(4, dict(goals=1, kinds={"TIRO_LIBRE": 1}), **FREE_KICKS))),
    (2, ectx(many(5, assists=3)), ectx(short(5, dict(assists=2), assists=3))),
    (3, ectx([], league_titles=leagues_of(3)), ectx([], league_titles=leagues_of(2))),
    (4, ectx(cups(3, 3)), ectx(cups(3, 2))),
    (5, ectx(many(15)), ectx(short(15, dict(goals=0)))),
    (6, ectx([rec(cup_final=True, kinds={"TIRO_LIBRE": 1})]), ectx([rec(cup_final=True)])),
    (7, ectx(many(20)), ectx(short(20, dict(conceded=1)))),
    (8, ectx(many(50)), ectx(short(50, DRAW))),
    (9, ectx(many(5, assists=1)), ectx(short(5, dict(assists=0), assists=1))),
    (10, ectx(many(80)), ectx(many(79))),
]
