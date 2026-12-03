"""Otorga las cartas de evento de los periodos que ya terminaron (semana, mes y año). Tarea diaria.

Uso:  python -m app.tools.event_cards
Usa RIVAL_DATABASE_URL igual que la API. Se puede correr varias veces: no otorga nada dos veces.
"""

from app.domain.sports_catalog import SportCatalog
from app.persistence.database import make_engine, make_session_factory, session_scope
from app.services import event_periodic
from app.services.clock import SystemClock
from app.services.context import ServiceContext
from app.settings import Settings


def main() -> None:
    settings = Settings()
    engine = make_engine(settings.database_url)
    for session in session_scope(make_session_factory(engine)):
        ctx = ServiceContext(db=session, clock=SystemClock(), catalog=SportCatalog.load(settings.catalog_path),
                             session_ttl=settings.session_ttl, session_idle=settings.session_idle)
        print(f"Cartas de evento nuevas: {event_periodic.run(ctx)}")


if __name__ == "__main__":
    main()
