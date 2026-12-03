# Sprint 35 — Lo que salió de probar en el iPhone

- **Fecha:** 29/11/2026
- **Meta (PO):** corregir lo que el dueño vio en el iPhone y simular lo que no alcanzó a probar.
- **Estado:** Verificado en SQLite y en las pruebas de la app. Falta verlo de nuevo en el iPhone.

## Lo que pidió el dueño (29/11/2026)

1. **El apodo no salía en la carta.** Ahora se elige: **nombre completo o apodo**, al crear la ficha y con «Editar mi ficha» desde la propia carta.
2. **Los atributos de la izquierda no estaban alineados.** El número y la sigla van ahora en columnas fijas.
3. **Al buscar partido, definir 5 vs 5, 9 vs 9 u 11 vs 11.** Por defecto sale el de la modalidad del equipo, y se puede cambiar a mano, por ejemplo a 3 vs 3.
4. **En la plantilla, las cartas como son en realidad:** en titulares, jugadores y comparar.
5. **Las cartas salían cuadradas.** Ahora tienen la forma de RIVAL del lienzo, con esquinas cortadas y punta abajo.
6. **«Simula tú lo demás»:** solo alcanzó a crear la ficha y retar.

## Decisiones técnicas

- **Nombre en la carta:**
  - Columna `card_name_choice` (FULL o NICKNAME, migración 0018). Para mostrar el apodo hay que escribirlo (`NICKNAME_REQUIRED`).
  - La ficha y la plantilla traen `card_name`. Las cartas de la app lo usan en todas partes: ficha, plantilla y comparar.
- **«Editar mi ficha»:** reutiliza «Crea tu ficha» con los datos ya guardados. Al guardar, la carta se vuelve a cargar.
- **Forma de la carta:**
  - `TierFoil` dibuja la lámina como un polígono SVG con el degradado del nivel, el marco y la línea interior.
  - Los efectos animados quedan dentro de la lámina y no tocan las esquinas ni la punta.
  - No hizo falta instalar nada nuevo.
  - El reverso dejó espacio abajo para que la punta no tape el texto.
- **Comparar:** muestra arriba las dos cartas reales en lugar de solo el nombre y la media.
- **Jugadores por lado:**
  - `players_per_side` en la búsqueda (columna nueva) y en las condiciones del contrato (dentro del JSON de la versión, sin migración).
  - Va de 2 a 11, y vacío significa el de la modalidad.
  - Pasa de la búsqueda al contrato y se puede cambiar al proponer un cambio.
- **Búsquedas y retos de otras modalidades:** ahora se ven y se aceptan entre equipos de distinta modalidad, porque cada búsqueda dice cuántos juegan por lado. Las sugerencias de rivales siguen siendo por modalidad.
- **DT, «planilla completa»:** usa los jugadores por lado pactados en el contrato, si los hay.
- **Simulación** (`tests/api/test_api_e2e_season.py`), solo por la API y con usuarios de prueba:
  1. Un DT arma su equipo y dos jugadores se unen.
  2. Un agente libre se publica.
  3. Búsqueda 5 vs 5, oferta del rival y contrato con 5 por lado.
  4. El agente libre acepta como refuerzo.
  5. Convocatoria, firmas, resultado confirmado por el rival y planilla.
  6. Cada uno califica a su compañero sorteado y uno de ellos califica al DT.
  7. Al final: el apodo sale en la carta, los atributos subieron, el refuerzo progresó sin unirse al equipo y el DT suma su partido.

  Pasó sin cambios en el código de la app.
- **Base del teléfono** (`rival_phone.db`, se crea sin migraciones): se le agregaron a mano las columnas nuevas de los Sprints 32 y 35. Solo se sumaron columnas; no se borró nada.

## Segunda prueba en el iPhone (29/11/2026)

Lo que vio el dueño y cómo se corrigió:

- **Líneas oscuras y un brillo con cortes rectos en el frente.**
  - Los efectos animados (brillo, tornasol, aurora y borde que late) se recortaban con un rectángulo dentro de la carta. Por eso quedaban bordes rectos.
  - Ahora se dibujan en SVG dentro de la misma silueta de la carta (`ShapeFx.tsx`): la lámina con su degradado y una franja inclinada que la recorre, recortada con `ClipPath`.
  - El brillo que pasa es ahora como el del lienzo, y el Bronce también lo tiene.
- **El reverso cambiaba de tamaño y no se veía toda la información.**
  - El relleno del reverso achicaba también el dibujo de la lámina, así que la forma quedaba más angosta que el contenido.
  - Ahora la lámina y sus efectos ocupan siempre toda la carta y el relleno se aplica solo al contenido (`TierFoil`).
  - Se corrigió igual en la ficha, la plantilla y jugadores.
- **El reverso mostraba el nombre completo:** ahora usa el nombre de la carta (nombre completo o apodo, según eligió).
- **El cuadro de la media del equipo y sus diseños** siguen siendo un recuadro (`shape="box"`): la forma de carta es solo para las cartas.

## Tercera prueba: efectos exactos del lienzo (29/11/2026)

El dueño pidió que los efectos de las cartas sean exactamente los del lienzo y que se quite la línea blanca que pasaba por la carta: el Bronce del lienzo no tiene brillo.

- **`tierFx.ts`:** el fondo y los efectos de los 19 niveles, copiados del tablero «Cartas: básicas por media y especiales por hazañas» del lienzo:
  - Fondo: degradado lineal o radial con sus paradas, más las manchas de Galaxia.
  - Textura:
    - Rayas en Plata.
    - Marco interior en Oro.
    - Facetas en Oro brillante, Diamante, Diamante Fantasía y Diamante Rojo.
    - Cuadrícula en Rubí.
    - Anillo en Esmeralda.
    - Rayos en Padparadscha y Prisma.
    - Vidrio en Grandidierita.
    - Rayas verticales en Painita.
    - Marco dorado en Corona.
  - Brillo que recorre, con su color y sus segundos por vuelta. Cruza en el 60 % de la vuelta y descansa el resto, como `rv-sweep`.
  - Tornasol que corre (`rv-holo`), destellos (`rv-twinkle`), resplandor interior que late (`rv-pulse`), segunda lámina de Alejandrita (`rv-alex`), aurora de Élite (`rv-aurora`) y marco de cada nivel (dorado, blanco, neón o el de Galaxia).
- **El Bronce no tiene ningún efecto.** También se quitó la línea interior oscura que se había agregado a todas las cartas: en el lienzo solo el Oro la lleva, como textura.
- **Se dibuja en SVG** (`TierBg`, `TierTexture`, `ShapeFx`, `TierGlow`, `TierEffects`), recortado con la silueta de la carta.
- **Diferencias que quedan** [SUPUESTO]:
  - Los degradados cónicos del lienzo (Diamante y Diamante Rojo) se dibujan como lineales con los mismos colores.
  - El desenfoque de la aurora se imita con degradados radiales.
  - El marco de Galaxia no gira: muestra sus colores en degradado.
- **Prueba:** `tests/tierFx.test.ts` fija que cada nivel tiene sus efectos y que el Bronce no tiene ninguno.

## Loop 4 — Verificación (salidas reales del 29/11/2026)

| Verificación | Resultado |
| --- | --- |
| `pytest` en SQLite | 407 aprobadas, 10 omitidas (las de PostgreSQL) |
| `pytest` completo en PostgreSQL 16 local | 417 aprobadas, 0 omitidas |
| `alembic upgrade head` + `alembic check` | Sin diferencias con los modelos |
| `tsc --noEmit` | 0 errores |
| Pruebas de la app (`node --test` / `jest`) | 83 / 92 aprobadas (después de la tercera prueba) |
| Simulación de punta a punta | Aprobada |
| En el iPhone | POR VERIFICAR |
