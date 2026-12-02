# Prodigios: 7 poderes con karma y 15 desafíos (diseño, Sprints 44–45)

Fecha: 01/12/2026. Estado: por aprobar por el dueño.

- **Diseño visual aprobado** en el teléfono: prototipos `mobile/src/ui/prodigy/`, documentados en `docs/prodigios-componentes.md`.
- **Desafíos y karma:** en el lienzo, página «Modo manager», mesas «Prodigios».

## Para qué

Es la familia más difícil de RIVAL, por encima de las láminas de leyenda. Son 7 poderes (Voltaje, Escarcha, Brasa, Ceniza, Neón, Hormigón y Holograma). Cada uno tiene dos caras según el **karma** del jugador: Héroe (juego limpio y de equipo) o Villano (juego despiadado pero legal). **Nada premia el juego sucio.**

Los nombres y el diseño son propios de RIVAL: no se usa nada de ningún juego (nombre, personajes, símbolos ni términos).

## Lo que decidió el dueño

- **Séptima carta, Holograma** (01/12/2026): luz sólida digital. Héroe en azul y verde, con alas y espada de luz. Villano en rojo y amarillo, con cuernos y garras. Diseño propio, sin nada de ningún juego. Media 97.

- **Desafíos:** 15 por carta.
- **Media mínima:** de 95 a 97.
- **Color:** depende del karma, con dos versiones de color por poder.
- **Karma por estilo de juego** (opción 1).
- **Animaciones:** las de los prototipos aprobados:
  - capas en 2.5D que se mueven al inclinar el teléfono;
  - brillo del marco según la inclinación;
  - partículas en la GPU;
  - una revelación al ganar la carta;
  - Ceniza que se quema como papel;
  - Hormigón con columnas hexagonales en 3D.

## Enfoque

Un solo enfoque razonable: **reutilizar el motor de las láminas de leyenda.** Ese motor ya tiene `LegendContext`, el registro por partido con la línea de tiempo en vivo validada, las reglas antitrampa (rivales distintos, en vivo igual a la planilla, tipos de gol confirmados) y la entrega como `SpecialCard`.

Un motor aparte duplicaría todo eso y podría quedar con reglas distintas, así que se descarta.

## Decisiones de Claude [DECISIÓN], para revisar

1. **Códigos y media mínima:**

   | Código | Media |
   |---|---|
   | `PRODIGIO_VOLTAJE` | 95 |
   | `PRODIGIO_ESCARCHA` | 95 |
   | `PRODIGIO_BRASA` | 96 |
   | `PRODIGIO_CENIZA` | 96 |
   | `PRODIGIO_NEON` | 97 |
   | `PRODIGIO_HORMIGON` | 97 |
   | `PRODIGIO_HOLOGRAMA` | 97 |

   La media se mide al completar el desafío 15. Después la carta no se pierde aunque la media baje.
2. **Se pueden ganar en cualquier posición**, Hormigón incluido: lo que se mide es el muro del equipo jugando el jugador.
3. **Karma:** se calcula sobre los **últimos 30 partidos confirmados** del jugador.
   - **Héroe +1 por partido:**
     - hizo check-in;
     - la media de las valoraciones de sus compañeros es de 4★ o más;
     - jugó como refuerzo o préstamo;
     - fue a una convocatoria que había aceptado (estado aceptado y está en la planilla).
   - **Héroe −5** por cada sanción recibida en las fechas de esa ventana.
   - **Villano +1 por partido:**
     - ganó por 4 o más;
     - remontó, es decir, ganó o empató yendo abajo (necesita la línea en vivo válida);
     - marcó un gol en el descuento (en vivo);
     - hizo un hat-trick;
     - le ganó a un rival que ya había vencido antes.
   - Gana el lado con más puntos; si empatan, es **Héroe**. Sin partidos, Héroe.
4. **Color según el karma actual:** el color de la carta sigue al karma de ese momento (se recalcula al abrir la ficha). La carta ganada no se pierde.
   - La ficha muestra el karma («Héroe 14 · Villano 9»).
   - El aviso de carta nueva dice el karma con que se ganó.
5. **Desafíos:** son los 105 del lienzo, con las mismas reglas antitrampa de las láminas de leyenda:
   - partidos confirmados y en la planilla;
   - en vivo válido solo si el marcador y los goles del jugador coinciden con lo confirmado;
   - rachas con 3 rivales distintos o más;
   - conteos con `min(3, meta)` rivales distintos.

   Los desafíos que dependen de otras cartas leen lo que ya está guardado:
   - «Jugador del Mes» (`JUGADOR_MES`) y «Once del Año» (`ONCE_ANIO`), de `EventCard`;
   - «10 cartas de hazaña», de `FeatCard`;
   - «3 láminas de leyenda» y «tener Titán», de `SpecialCard`.
6. **Cálculo solo cuando sirve:** el avance y la entrega se calculan solo si la media del jugador es de 95 o más. La pantalla «Prodigios» sí muestra el avance completo a cualquiera, igual que las láminas de leyenda.
7. **La app:**
   - los prototipos pasan a ser los componentes definitivos y la pantalla de prueba se quita;
   - nueva pantalla «Prodigios», que se abre desde la ficha, con las 7 cartas, su avance de 15 y el karma del jugador;
   - la vitrina acepta el tipo `PRODIGY`, en el color del karma actual;
   - la revelación se muestra al ganarla;
   - solo se anima una carta a la vez: la de la ficha o la que está abierta; las demás van quietas;
   - con «reducir movimiento», todas quedan quietas.

## Lo que no se hace

- No hay karma de equipo ni del DT.
- El karma no cambia nada más que el color: no da ventajas ni monedas.
- No se compran ni se intercambian.

## Partes

- **Sprint 44, backend:**
  - cálculo del karma, con pruebas;
  - los 105 desafíos en 7 archivos, con pruebas de un caso que cumple y otro que no;
  - avance, entrega y API (`GET /api/v1/users/{id}/prodigios`, con el karma);
  - vitrina `PRODIGY`.
- **Sprint 45, app:**
  - modelos y API;
  - componentes definitivos a partir de los prototipos;
  - pantalla «Prodigios», vitrina y revelación;
  - pruebas;
  - prueba en el iPhone.
