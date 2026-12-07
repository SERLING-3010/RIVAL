import pytest

from app.domain.errors import DomainError
from app.domain.match_stats import PlayerStats, claims_of, validate_stats


def code_of(goals, score, stats):
    with pytest.raises(DomainError) as info:
        validate_stats(goals, score, stats)
    return info.value.code


def test_valid_sheet_passes():
    validate_stats(
        {1: 2, 2: 0, 3: 0}, 2,
        {2: PlayerStats(assists=2), 3: PlayerStats(saves=7, penalties_saved=1, goalkeeper=True)},
    )


def test_two_goalkeepers_refused():
    stats = {2: PlayerStats(goalkeeper=True), 3: PlayerStats(goalkeeper=True)}
    assert code_of({1: 0, 2: 0, 3: 0}, 0, stats) == "TWO_GOALKEEPERS"


def test_saves_only_for_goalkeeper():
    assert code_of({1: 0}, 0, {1: PlayerStats(saves=3)}) == "SAVES_NOT_GOALKEEPER"
    assert code_of({1: 0}, 0, {1: PlayerStats(penalties_saved=1)}) == "SAVES_NOT_GOALKEEPER"


def test_assists_cannot_exceed_team_goals():
    stats = {2: PlayerStats(assists=2), 3: PlayerStats(assists=1)}
    assert code_of({1: 2, 2: 0, 3: 0}, 2, stats) == "ASSISTS_EXCEED_GOALS"


def test_player_cannot_assist_own_goals():
    assert code_of({1: 2}, 2, {1: PlayerStats(assists=1)}) == "ASSISTS_EXCEED_GOALS"


def test_limits():
    gk = {"goalkeeper": True}
    assert code_of({1: 0}, 0, {1: PlayerStats(saves=61, **gk)}) == "SAVES_OUT_OF_RANGE"
    assert code_of({1: 0}, 0, {1: PlayerStats(penalties_saved=11, **gk)}) == "SAVES_OUT_OF_RANGE"
    assert code_of({1: 0}, 0, {1: PlayerStats(saves=-1, **gk)}) == "SAVES_OUT_OF_RANGE"
    assert code_of({1: 0}, 0, {1: PlayerStats(penalties_saved=-1, **gk)}) == "SAVES_OUT_OF_RANGE"
    validate_stats({1: 0}, 0, {1: PlayerStats(saves=60, penalties_saved=10, **gk)})


def test_negative_assists_refused():
    assert code_of({1: 1, 2: 0}, 1, {2: PlayerStats(assists=-1)}) == "SAVES_OUT_OF_RANGE"


def test_stats_for_player_not_in_sheet_refused():
    assert code_of({1: 0}, 0, {9: PlayerStats(assists=0)}) == "STATS_PLAYER_NOT_IN_LINEUP"


def test_claims_of_rows():
    assert claims_of({3: PlayerStats(saves=7, penalties_saved=1, goalkeeper=True), 2: PlayerStats(assists=2)}) == [
        (2, "ASSIST", 2), (3, "SAVE", 7), (3, "PENALTY_SAVED", 1)]
