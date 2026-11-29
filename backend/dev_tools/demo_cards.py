"""Cartas de evento de MUESTRA para revisar los diseños sin jugar partidos (solo bases de prueba).

Uso:  python dev_tools/demo_cards.py --user 1            carga una carta de cada tipo de evento
      python dev_tools/demo_cards.py --user 1 --remove   las quita
Usa RIVAL_DATABASE_URL. Las cartas llevan la clave DEMO-… para distinguirlas y poder quitarlas. Solo
cartas de evento: no tienen bono, así que no cambian la media (las hazañas sí la cambiarían).
No usar en la base del piloto.
"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import delete  # noqa: E402

from app.domain.sports_catalog import SportCatalog  # noqa: E402
from app.persistence.database import make_engine, make_session_factory, session_scope  # noqa: E402
from app.persistence.models_cards import EventCard  # noqa: E402
from app.services import event_card_service  # noqa: E402
from app.services.clock import SystemClock  # noqa: E402
from app.services.context import ServiceContext  # noqa: E402
from app.settings import Settings  # noqa: E402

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
            result = session.execute(delete(EventCard).where(EventCard.user_id == args.user,
                                                             EventCard.period_key.like("DEMO-%")))
            print(f"Cartas de muestra quitadas: {result.rowcount}")
            return
        given = sum(event_card_service.award(ctx, args.user, code, f"DEMO-{code}", label) for code, label in SAMPLES)
        print(f"Cartas de muestra cargadas: {given}")


if __name__ == "__main__":
    main()
