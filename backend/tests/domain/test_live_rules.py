from datetime import UTC, datetime, timedelta

import pytest

from app.domain.errors import DomainError
from app.domain.live_rules import (
    LiveMode,
    can_guest_start,
    check_start_window,
    default_mode,
    durations,
    goal_minute,
)

KICKOFF = datetime(2026, 12, 5, 18, 0, tzinfo=UTC)


def at(hour: int, minute: int) -> datetime:
    return KICKOFF.replace(hour=hour, minute=minute)


def test_window():
    with pytest.raises(DomainError) as early:
        check_start_window(KICKOFF, at(17, 29))
    assert early.value.code == "LIVE_OUT_OF_WINDOW"
    for ok in (at(17, 30), at(18, 0), at(21, 0)):
        check_start_window(KICKOFF, ok)
    with pytest.raises(DomainError) as late:
        check_start_window(KICKOFF, at(21, 1))
    assert late.value.code == "LIVE_OUT_OF_WINDOW"


def test_guest_grace():
    assert not can_guest_start(KICKOFF, at(18, 14))
    assert can_guest_start(KICKOFF, at(18, 15))


def test_goal_minute():
    start = KICKOFF
    assert goal_minute(start, start, 25, 0) == (1, 0)
    assert goal_minute(start, start + timedelta(minutes=24, seconds=30), 25, 0) == (25, 0)
    assert goal_minute(start, start + timedelta(minutes=27, seconds=10), 25, 0) == (25, 3)
    assert goal_minute(start, start + timedelta(minutes=3, seconds=5), 25, 25) == (29, 0)
    assert goal_minute(start, start + timedelta(minutes=70), None, 0) == (71, 0)


def test_durations():
    first_end = KICKOFF + timedelta(minutes=26)
    second_start = first_end + timedelta(minutes=5)
    ended = second_start + timedelta(minutes=27)
    assert durations(KICKOFF, first_end, second_start, ended) == (1560, 1620, 3480)
    assert durations(KICKOFF, None, None, KICKOFF + timedelta(minutes=50)) == (None, None, 3000)


def test_default_mode():
    assert default_mode(5) == LiveMode.HALVES_25
    assert default_mode(7) == LiveMode.HALVES_25
    assert default_mode(11) == LiveMode.HALVES_45
    assert default_mode(None) == LiveMode.HALVES_45
