# Sprint 43 — Láminas de leyenda (app)

- **Fecha:** 01/12/2026
- **Meta (PO):** que las 8 láminas se vean animadas en la app con tecnología de vanguardia, que cada jugador vea su avance en los 10 objetivos y que pueda mostrar una lámina ganada como su carta.
- **Plan:** `docs/superpowers/plans/2026-11-30-laminas-especiales.md` (tareas 6 a 10).
- **Estado:** verificado en las pruebas de la app. Falta verlo en el iPhone.

## Qué se hizo

- **Animación en la GPU:** Skia 2.14 y Reanimated 4.7, que ya vienen en Expo 58 (funcionan en Expo Go).
  - `LegendCanvas` dibuja un sombreador `RuntimeEffect` recortado con la silueta de la carta.
  - Con «reducir movimiento», o en las vistas quietas, no usa el reloj de animación.
- **Los 8 sombreadores** (`src/ui/legend/shaders/`), todos con el mismo ruido compartido:
  - **fuego:** llama que sube;
  - **hielo:** escarcha desde las esquinas, con grietas y brillo;
  - **rayo:** descargas y destello;
  - **piedra:** grietas doradas;
  - **remolino:** espiral que gira;
  - **ácido:** líquido con ondas y gotas;
  - **niebla:** desvanecido;
  - **eclipse:** disco frente al sol con corona.

  El que más cuesta hace 2 llamadas de ruido por píxel.
- **`LegendCard`:** texto con contorno oscuro, fondo de color `halo` y temblor de Bajo Cero al final de cada ciclo de 6 s.
- **Pantalla «Láminas de leyenda»:** se abre desde la ficha del jugador. Muestra las 8 con «n de 10» y, al tocar una, sus 10 objetivos (con «en vivo» y ✓). Si la lámina está ganada, dice «Ganada el …». En Titán, a quien no puede ganarla le dice «Solo para arqueros y defensas».
  - Solo la lámina abierta se anima; las otras 7 van quietas.
- **Vitrina:** la lámina ganada se dibuja animada en la carta grande del jugador y quieta en las vistas previas y en la plantilla.

## Pruebas

- **App:** `npx tsc --noEmit` limpio; `npm test` → **107 node + 144 jest passed**. [VERIFICADO EN ENTORNO] Los 8 sombreadores compilan en CanvasKit.
- **Base del teléfono:** se creó la tabla `match_rating`.
- **iPhone:** POR VERIFICAR (dueño). Hay que ver:
  - que las 8 animaciones se vean bien y fluidas;
  - que el texto se lea sobre cada fondo;
  - que Bajo Cero tiemble al final de cada ciclo.

## Pendiente

- **Cuadro quieto:** se usa el mismo instante (2,5 s) para las 8 láminas. Si alguna se ve mejor en otro momento, se ajusta al revisarlas en el teléfono.
- **Pantalla de láminas:** mientras carga la ficha, cada carta muestra «0» y «—».
