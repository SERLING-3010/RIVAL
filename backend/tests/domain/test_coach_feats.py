"""Hazañas del DT (Sprint 34)."""

from app.domain.coach_feats import BY_CODE, CARDS, CoachCompetitions, bonus
from app.domain.feat_rules import MatchRecord, Progress


def m(result="W", scored=2, conceded=0, rival=0, lea=None, organized=False):  # type: ignore[no-untyped-def]
    return MatchRecord(opponent_id=rival, result=result, goals=0, scored=scored, conceded=conceded,
                       stars={"LEA": lea} if lea else {}, checked_in=organized)


def run(code: str, records: list[MatchRecord], comps: CoachCompetitions | None = None) -> Progress:
    return BY_CODE[code].rule(records, comps or CoachCompetitions())


def test_ten_coach_feats_with_their_bonus():
    assert len(CARDS) == 10 and all(c.code.startswith("DT_") for c in CARDS)
    assert bonus({c.code for c in CARDS}) == 10  # 16 en total, con tope +10
    assert bonus({"DT_ESTRATEGA", "DT_INVICTO"}) == 3


def test_streaks_and_windows():
    wins = [m(rival=i % 4) for i in range(10)] + [m("L", rival=i % 4) for i in range(5)]
    assert run("DT_ESTRATEGA", wins).reached
    assert run("DT_MURO", [m(rival=i % 4) for i in range(5)]) == Progress(5, 5, True)
    assert not run("DT_MURO", [m(rival=1) for _ in range(5)]).reached  # siempre el mismo rival
    assert run("DT_MAQUINA", [m(scored=3, rival=i % 4) for i in range(5)]).reached
    assert run("DT_RELOJ", [m(rival=i % 4, organized=True) for i in range(15)]).reached
    assert run("DT_LIDER", [m(rival=i % 4, lea=5 if i % 2 else 4) for i in range(10)]) == Progress(45, 45, True)
    assert not run("DT_LIDER", [m(rival=i % 4, lea=5) for i in range(9)] + [m(rival=2)]).reached  # sin calificar


def test_competitions():
    assert run("DT_FORMADOR", [], CoachCompetitions(improved_players=3)) == Progress(3, 5, False)
    assert run("DT_LIGA", [], CoachCompetitions(league_champion=True)).reached
    assert run("DT_DOBLETE", [], CoachCompetitions(double=True)).reached
