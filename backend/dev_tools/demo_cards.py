"""Cartas de MUESTRA para revisar los diseños sin jugar partidos (solo bases de prueba).

Uso:  python dev_tools/demo_cards.py --user 1            carga todas: eventos, especiales, hazañas y las del DT
      python dev_tools/demo_cards.py --user 1 --remove   las quita
Usa RIVAL_DATABASE_URL. Las de evento llevan la clave DEMO-…; las especiales y las hazañas, la fecha de
muestra DEMO_AT, para poder quitarlas. Las hazañas suman su ventaja (tope +10), así que la media sube
mientras estén cargadas. No usar en la base del piloto.
"""

import argparse
import sys
from datetime import UTC, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import delete, select  # noqa: E402

from app.domain import coach_feats, feat_cards, special_cards  # noqa: E402
from app.domain.sports_catalog import SportCatalog  # noqa: E402
from app.persistence.database import make_engine, make_session_factory, session_scope  # noqa: E402
from app.persistence.models_cards import EventCard, FeatCard, SpecialCard  # noqa: E402
from app.services import event_card_service  # noqa: E402
from app.services.clock import SystemClock  # noqa: E402
from app.services.context import ServiceContext  # noqa: E402
from app.settings import Settings  # noqa: E402

DEMO_AT = datetime(2026, 11, 1, 12, 0, tzinfo=UTC)  # la fecha que marca las de muestra

SAMPLES = [
    ("FIGURA_FECHA", "Fecha 48 (muestra)"),
    ("JUGADOR_MES", "Noviembre 2026 (muestra)"),
    ("ONCE_TEMPORADA", "Liga del Prado · 2026-2 (muestra)"),
    ("ONCE_ANIO", "Año 2026 (muestra)"),
    ("DUELO", "Chuchuwaza vs Bravos (muestra)"),
    ("CAMINO_COPA", "Copa del Prado (muestra)"),
    ("MOMENTO", "Manita · Chuchuwaza vs Bravos (muestra)"),
    ("ROMPE_RECORDS", "Récord: 5 goles en un partido (muestra)"),
    ("REVELACION", "Noviembre 2026 (muestra)"),
    ("DUPLA", "Con un compañero · 12 + 11 goles (muestra)"),
    ("LEYENDA", "El Prado · 100 partidos (muestra)"),
]


def _add_owned(session, user_id: int) -> tuple[int, int]:
    """Las especiales y las hazañas (del jugador y del DT) que todavía no tiene."""
    specials = set(session.scalars(select(SpecialCard.code).where(SpecialCard.user_id == user_id)))
    feats = set(session.scalars(select(FeatCard.code).where(FeatCard.user_id == user_id)))
    new_specials = [c for c in special_cards.CODES if c not in specials]
    new_feats = [c for c in [*feat_cards.BY_CODE, *coach_feats.BY_CODE] if c not in feats]
    session.add_all(SpecialCard(user_id=user_id, code=c, earned_at=DEMO_AT) for c in new_specials)
    session.add_all(FeatCard(user_id=user_id, code=c, earned_at=DEMO_AT) for c in new_feats)
    session.flush()
    return len(new_specials), len(new_feats)


def _remove(session, user_id: int) -> int:
    gone = session.execute(delete(EventCard).where(EventCard.user_id == user_id,
                                                   EventCard.period_key.like("DEMO-%"))).rowcount
    for model in (SpecialCard, FeatCard):
        gone += session.execute(delete(model).where(model.user_id == user_id, model.earned_at == DEMO_AT)).rowcount
    return gone


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--user", type=int, required=True)
    parser.add_argument("--remove", action="store_true")
    args = parser.parse_args()
    settings = Settings()
    for session in session_scope(make_session_factory(make_engine(settings.database_url))):
        ctx = ServiceContext(db=session, clock=SystemClock(), catalog=SportCatalog.load(settings.catalog_path),
                             session_ttl=settings.session_ttl, session_idle=settings.session_idle)
        if args.remove:
            print(f"Cartas de muestra quitadas: {_remove(session, args.user)}")
            continue  # con `return` la sesión se cerraría sin confirmar
        given = sum(event_card_service.award(ctx, args.user, code, f"DEMO-{code}", label) for code, label in SAMPLES)
        specials, feats = _add_owned(session, args.user)
        print(f"Cartas de muestra cargadas: {given} de evento, {specials} especiales, {feats} hazañas")


if __name__ == "__main__":
    main()
