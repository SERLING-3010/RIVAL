# Sprint 40 — Tarjeta «Próximo partido» en Inicio

- **Fecha:** 30/11/2026
- **Meta (PO):** que el partido de hoy, y su modo En vivo, quede a un toque desde Inicio, como en el lienzo. Antes había que entrar al equipo y luego a su lista de partidos.
- **Estado:** verificado en SQLite y en las pruebas de la app. Falta verlo en el iPhone.

## Qué partido se muestra (`next_match.py`)

Se busca entre todos tus equipos activos un partido **firmado y no cancelado**. Si hay uno **en vivo**, se muestra ese. Si no, el de hora pactada más cercana.

Un partido deja de mostrarse en tres casos:
- el partido en vivo terminó;
- el resultado quedó confirmado;
- pasaron más de 3 h de la hora pactada y nadie lo inició en vivo (desde ahí ya no se puede iniciar).

## API y app

- **API:** `GET /api/v1/me/next-match` devuelve el partido o `null`.
- **App:** `NextMatchCard` va en Inicio, justo debajo del saludo. Si no hay partido, no ocupa espacio. La tarjeta muestra:
  - fondo de noche con borde neón;
  - la modalidad («Fútbol 5»);
  - los dos escudos con sus iniciales; el del rival va en menta;
  - la hora y el lugar;
  - el botón «Ver partido», que abre el contrato.
- **Mientras se juega:** el título cambia a «● En vivo ahora», el borde se vuelve neón completo y el botón dice «Ver en vivo».

## Pruebas

- **Backend con SQLite:** `python -m pytest -q` → **459 passed, 14 skipped**. [VERIFICADO EN ENTORNO] No hay tablas nuevas ni cambios de concurrencia, así que no se volvió a correr PostgreSQL.
- **App:** `npx tsc --noEmit` limpio; `npm test` → **104 node + 107 jest passed**. [VERIFICADO EN ENTORNO]
- **iPhone:** POR VERIFICAR (dueño).
