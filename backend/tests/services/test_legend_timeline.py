"""Línea de tiempo en vivo de las láminas de leyenda: goles del jugador, descanso, tipos y cierre automático."""

from datetime import timedelta

import pytest
from sqlalchemy import select

from app.domain.legend_ghost_eclipse import FANTASMA
from app.domain.live_rules import LiveMode
from app.persistence.models_cards import GoalClaim
from app.persistence.models_live import MatchLive
from app.services import contract_service, goal_claim_service, legend_history, lineup_service, live_goal_service
from app.services import live_service, result_service
from tests.services.contract_helpers import matched_scene


@pytest.fixture
def s(ctx, clock):
    scene = matched_scene(ctx)
    for owner in (scene["host_owner"], scene["guest_owner"]):
        contract_service.sign(ctx, owner, scene["contract_id"], version=1)
    clock.advance(timedelta(hours=29, minutes=40))
    live_service.start(ctx, scene["host_owner"], scene["contract_id"], LiveMode.HALVES_25)
    return scene


def _goal(ctx, clock, s, minutes, mine=True, scorer=True, kind=None):
    clock.advance(timedelta(minutes=minutes))
    team = s["host"].id if mine else s["guest"].id
    who = s["host_owner"].id if mine and scorer else None
    live_goal_service.add(ctx, s["host_owner"], s["contract_id"], team, who, kind)


def _second_half(ctx, clock, s):
    clock.advance(timedelta(minutes=2))
    live_service.half_time(ctx, s["host_owner"], s["contract_id"])
    live_service.second_half(ctx, s["host_owner"], s["contract_id"])


def _close(ctx, s, host, guest, my_goals, kinds=(), end=True):
    owner, cid = s["host_owner"], s["contract_id"]
    if end:
        live_service.end(ctx, owner, cid)
    for o in (owner, s["guest_owner"]):
        result_service.report(ctx, o, cid, host, guest)
    lineup_service.record(ctx, owner, cid, [(owner.id, my_goals)], kinds={owner.id: list(kinds)} if kinds else None)
    for claim in ctx.db.scalars(select(GoalClaim).where(GoalClaim.contract_id == cid)).all():
        goal_claim_service.decide(ctx, s["guest_owner"], claim.id, accept=True)
    [r] = legend_history.context(ctx, owner.id).records
    return r


def test_live_ignored_when_my_goals_differ(ctx, clock, s):
    _goal(ctx, clock, s, 5)
    _goal(ctx, clock, s, 5, scorer=False)
    _second_half(ctx, clock, s)
    _goal(ctx, clock, s, 5, mine=False)
    r = _close(ctx, s, 2, 1, my_goals=2)  # la planilla le da 2; en vivo marcó 1
    assert r.timeline is None and r.half_time is None


def test_no_half_time_without_second_half(ctx, clock, s):
    _goal(ctx, clock, s, 5)
    _goal(ctx, clock, s, 40, mine=False)  # nadie marcó el descanso: todo queda en el primer tiempo
    r = _close(ctx, s, 1, 1, my_goals=1)
    assert r.timeline is not None and r.half_time is None


def test_kinds_come_from_each_live_goal(ctx, clock, s):
    _goal(ctx, clock, s, 5, kind="CABEZA")
    _second_half(ctx, clock, s)
    _goal(ctx, clock, s, 28, kind="PENAL")  # descuento del segundo tiempo
    r = _close(ctx, s, 2, 0, my_goals=2, kinds=["PENAL", "CABEZA"])
    assert [(e.kind, e.period, e.added > 0) for e in r.timeline] == [("CABEZA", 1, False), ("PENAL", 2, True)]
    legend = legend_history.context(ctx, s["host_owner"].id)
    assert not FANTASMA.objectives[2].measure(legend).reached


def test_live_kind_needs_a_confirmed_claim(ctx, clock, s):
    _goal(ctx, clock, s, 5, kind="CABEZA")
    _second_half(ctx, clock, s)
    _goal(ctx, clock, s, 5, kind="CABEZA")
    r = _close(ctx, s, 2, 0, my_goals=2, kinds=["CABEZA", "PENAL"])  # una sola cabeza confirmada
    assert [e.kind for e in r.timeline] == ["CABEZA", None]


def test_history_does_not_close_the_live(ctx, clock, s):
    _goal(ctx, clock, s, 5)
    clock.advance(timedelta(hours=5))  # nadie terminó: vencido el cierre automático cuenta como terminado
    _close(ctx, s, 1, 0, my_goals=1, end=False)  # el reporte del resultado ya lo cierra solo
    live = ctx.db.scalar(select(MatchLive).where(MatchLive.contract_id == s["contract_id"]))
    live.ended_at, live.auto_ended = None, False  # como si nadie lo hubiera consultado todavía
    ctx.db.flush()
    [r] = legend_history.context(ctx, s["host_owner"].id).records
    assert r.timeline is not None
    assert live.ended_at is None  # leer el historial no escribe
