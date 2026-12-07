"""La carta del jugador y las láminas de leyenda (Sprint 42): costo y valor de mercado."""

from dataclasses import replace

from app.domain import legends
from app.domain.feat_rules import Progress
from app.domain.legend_rules import LegendContext
from app.services import attribute_service, card_queries, legend_history, special_card_service
from app.services.manager_views import PlayerStats
from tests.services.test_team_service import new_user

STATS = PlayerStats(0, 0, 0, 0, 0)


def with_media(monkeypatch, media):  # type: ignore[no-untyped-def]
    real = attribute_service.sheet
    monkeypatch.setattr(attribute_service, "sheet", lambda *a, **k: replace(real(*a, **k), media=media))


def calls(monkeypatch, done):  # type: ignore[no-untyped-def]
    seen: list[int] = []

    def context(ctx, user_id):  # type: ignore[no-untyped-def]
        seen.append(user_id)
        return LegendContext([], set(), {}, None)

    monkeypatch.setattr(legend_history, "context", context)
    monkeypatch.setattr(legends, "progress", lambda c: [(lg, [Progress(1, 1, done) for _o in lg.objectives])
                                                        for lg in legends.ALL])
    return seen


def test_face_skips_legend_history_below_85(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    with_media(monkeypatch, 84)
    seen = calls(monkeypatch, True)
    face = card_queries.face(ctx, user.id, STATS)
    assert seen == [] and not face.display_tier.startswith("LEYENDA_")


def test_face_builds_legend_history_from_85(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    with_media(monkeypatch, 85)
    seen = calls(monkeypatch, False)
    card_queries.face(ctx, user.id, STATS)
    assert seen == [user.id]


def test_face_awards_legend_and_adds_40_to_market_value(ctx, monkeypatch):
    user = new_user(ctx, "d@r.test")
    other = new_user(ctx, "e@r.test")
    with_media(monkeypatch, 86)
    calls(monkeypatch, False)
    base = card_queries.face(ctx, other.id, STATS)
    calls(monkeypatch, True)
    face = card_queries.face(ctx, user.id, STATS)
    codes = set(special_card_service.owned(ctx, [user.id])[user.id])
    assert {f"LEYENDA_{n}" for n in ("FUEGO", "HIELO", "RAYO", "HURACAN", "VENENO", "FANTASMA", "ECLIPSE")} <= codes
    assert face.market_value - base.market_value == 40 * len([c for c in codes if c.startswith("LEYENDA_")])
    assert not (face.display_tier or "").startswith("LEYENDA_")
