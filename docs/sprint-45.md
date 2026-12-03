# Sprint 45 — Prodigios (app)

- **Fecha:** 02/12/2026
- **Meta (PO):** que las 7 cartas Prodigio se vean en la app como los prototipos aprobados en el teléfono, que cada jugador vea su karma y su avance en los 15 desafíos, y que pueda mostrar una carta ganada.
- **Plan:** `docs/superpowers/plans/2026-12-01-prodigios.md` (tareas 6 a 9).
- **Estado:** verificado en las pruebas de la app. Falta verlo en el iPhone.

## Qué se hizo

- **Modelos y API** (`prodigyModels.ts`, `prodigyApi.ts`, `useProdigies.ts`). Hay un solo tipo de karma, `KarmaSide`.
- **Componentes definitivos** (`src/ui/prodigy/`): los prototipos aprobados pasaron a ser `ProdigyCard`, con los mismos efectos:
  - capas en 2.5D que se mueven al inclinar el teléfono;
  - brillo del marco según la inclinación;
  - partículas en la GPU;
  - Ceniza que se quema como papel y Hormigón con columnas hexagonales.

  La versión quieta no usa ni el reloj ni el sensor. Se quitó la pantalla de prueba.
- **Revelación:** empieza oculta, así que la carta terminada ya no se ve un instante antes de la animación. Se muestra sola al ganar la carta, con «Carta Prodigio · ganada como Héroe/Villano».
- **Pantalla «Prodigios»:** se abre desde la ficha. Muestra:
  - el karma («Héroe 14 · Villano 9») con una línea que explica cómo se calcula;
  - las 7 cartas con «n de 15», la media pedida y, si está ganada, «Ganada el …» y «Ver revelación»;
  - al tocar una carta, sus 15 desafíos.
- **Una sola carta animada a la vez:**
  - la abierta, o la de la revelación;
  - la carta grande queda quieta mientras se ve el reverso o una revelación;
  - las vistas previas y la plantilla van quietas;
  - con «reducir movimiento», todo va quieto.
- **Vitrina `PRODIGY`:** se dibuja en el color del karma actual, que manda el backend.

## Pruebas

- **App:** `npx tsc --noEmit` limpio; `npm test` → **113 node + 190 jest passed** (42 suites). [VERIFICADO EN ENTORNO] Los 14 sombreadores (7 poderes × 2 karmas) compilan en CanvasKit.
- **iPhone:** POR VERIFICAR (dueño). Hay que ver:
  - que las 7 cartas se vean igual que los prototipos, en Héroe y en Villano;
  - que la revelación empiece oculta y termine bien;
  - que solo se anime una carta a la vez y que el teléfono no se caliente.

## Pendiente

- **Fuentes en las pruebas:** Jest no tiene fuentes, así que el texto de la carta solo se puede ver en el teléfono.
