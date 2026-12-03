"""Cartas de hazaña (Sprint 31): rachas con rivales variados, ventanas y tope de +10."""

from app.domain.feat_cards import BY_CODE, CARDS, MAX_BONUS, Competitions, bonus, for_kind
from app.domain.feat_rules import MatchRecord, Progress


def m(goals: int = 0, conceded: int = 0, result: str = "W", rival: int = 0, **kw) -> MatchRecord:  # type: ignore[no-untyped-def]
    return MatchRecord(opponent_id=rival, result=result, goals=goals, scored=max(goals, 1), conceded=conceded, **kw)


def run(code: str, records: list[MatchRecord], comps: Competitions | None = None) -> Progress:
    return BY_CODE[code].rule(records, comps or Competitions())


def rivals(n: int, **kw) -> list[MatchRecord]:  # type: ignore[no-untyped-def]
    return [m(rival=i % 4, **kw) for i in range(n)]


def test_thirty_cards_split_by_position():
    assert len(CARDS) == 30 and len({c.code for c in CARDS}) == 30
    assert len(for_kind("FWD")) == 11 + 6 and len(for_kind("MID")) == 12 + 6  # Cerebro es solo del medio
    assert len(for_kind("DEF")) == 10 + 6 and len(for_kind("GK")) == 10 + 6


def test_maniatico_five_goals_in_five_matches():
    assert run("MANIATICO", rivals(5, goals=1)) == Progress(5, 5, True)
    assert run("MANIATICO", [m(goals=1, rival=i % 4) for i in range(4)] + [m(goals=0, rival=1)]).reached is False


def test_peak_needs_one_to_three_goals_in_fifteen_straight():
    assert run("PEAK", rivals(15, goals=2)).reached
    broken = rivals(7, goals=2) + [m(goals=4, rival=2)] + rivals(7, goals=2)
    assert run("PEAK", broken) == Progress(7, 15, False)  # 4 goles rompen la racha


def test_streaks_need_three_different_rivals():
    assert run("MURALLA", [m(rival=1) for _ in range(5)]) == Progress(5, 5, False)  # siempre el mismo rival
    assert run("MURALLA", rivals(5)).reached


def test_windows_and_competitions():
    cerrojo = rivals(4) + [m(conceded=2, rival=1)] + rivals(3) + [m(conceded=1, rival=2)] + rivals(1)
    assert run("CERROJO", cerrojo).reached  # 8 de 10 con portería a 0
    assert run("REPERTORIO", [m(goals=1, rival=i % 4, kinds={k: 1}) for i, k in
                              enumerate(["CABEZA", "PENAL", "CHILENA", "OLIMPICO"])] + rivals(6)).reached
    assert run("GOLEADOR_COPA", [], Competitions(cup_scorer=True)) == Progress(1, 1, True)
    assert run("CEREBRO", rivals(10, stars={"PAS": 4, "CTL": 5})).reached
    assert not run("CEREBRO", rivals(10)).reached  # sin calificaciones no hay racha


def test_bonus_has_a_cap_of_ten():
    assert bonus({"MANIATICO"}) == 1 and bonus({"PEAK", "CAZADOR"}) == 4
    assert bonus({c.code for c in CARDS}) == MAX_BONUS == 10
