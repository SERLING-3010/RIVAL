# Cartas 99 · Rediseño visual (reemplaza el dibujo de la Parte 3)

- **Fecha:** 06/12/2026
- **Base:** `docs/superpowers/specs/2026-12-02-cartas-99-design.md`. Las Partes 1 y 2 (datos, motor, API y pantalla) no cambian. Este documento reemplaza la regla «sin animación» y el dibujo por siluetas vectoriales.

## Por qué

El dueño vio en el iPhone las 20 cartas hechas a partir de los SVG del lienzo y las rechazó todas, con estas razones:

- los dibujos son básicos;
- la textura y el marco también;
- los nombres son demasiado grandes («La Tortuga Guerrera» casi se sale de la carta);
- la insignia «99» sobra.

Las Cartas 99 son lo más difícil de conseguir en RIVAL, así que tienen que verse como el premio mayor: un diseño que dé ganas de tenerlo, con un dibujo de verdad y un brillo vivo que se mueva cuando se inclina el teléfono. La tecnología es la misma de las cartas Prodigio, que el dueño ya aprobó.

## Metas

- **Ilustración detallada.** Cada carta lleva una ilustración pintada de su figura (león, cabra, androide…), todas en un solo estilo de familia. El dueño aprobó el estilo con tres muestras: León, Cabra y Androide.
- **Animación como en las Prodigio**, en un solo lienzo de Skia:
  - fondo vivo;
  - profundidad al inclinar;
  - brillo holográfico sobre la figura que sigue la inclinación;
  - marco dorado con luz que lo recorre;
  - un barrido de brillo de vez en cuando.
- **Textos chicos y prolijos.** Ningún nombre se sale de la carta.

## Lo que no se hace

- **Revelación al ganar la carta** (la secuencia de las Prodigio). Se puede agregar después.
- **Cambios de datos, reglas u objetivos.**
- **Más de una carta animada a la vez.** En las listas las cartas quedan quietas, como pasa con las Prodigio.

## Lo que no puede pasar

- Que aparezca un jugador real, una cara reconocible, un número de camiseta, un escudo, una marca o un personaje registrado. Por ejemplo, el Androide no puede ser el de una película y la Tortuga no puede ser la de una serie.
- Que el brillo tape la figura o los textos, o que la carta pierda fluidez en el iPhone.
- Que la app se pese de más con las imágenes.

## Enfoques considerados

1. **Ilustraciones generadas con IA (Higgsfield) más la tecnología Prodigio.** Elegido por el dueño. Es lo único que sube de verdad la calidad del dibujo.
2. **Figuras de energía hechas en la GPU** (holograma o neón). Quedan coherentes con las Prodigio, pero el dibujo sigue siendo trazado a mano.
3. **Vectores más trabajados.** Es el camino que ya se rechazó.

## Las ilustraciones

- **Herramienta:** Higgsfield, modelo Nano Banana 2.1, formato 3:4 a 1k (896 × 1200). Cuestan 1,5 créditos cada una y se generan de a una.
  - Las tres muestras ya están hechas.
  - Para las otras 17 hacen falta unos 26 créditos y la cuenta tiene 5,5. Recargar es decisión y acción del dueño.
- **Estilo fijo de la familia:** ilustración épica de carta coleccionable, cabeza o figura en vista de tres cuartos, trazo de tinta nítido, pintura digital muy detallada, luz de contorno dramática, chispas o partículas del color de la carta, centrada, sobre fondo negro liso, sin texto, logos ni marco.
  - El texto exacto de cada pedido queda en `docs/design/cartas99/prompts.md`, para poder repetir una carta.
- **Qué muestra cada carta:** la figura aprobada en el lienzo, con su idea de siempre:
  - el Mago es solo el sombrero y el Ángel solo las alas;
  - la Cabra, el León, el Lobo y la Tortuga son cabezas;
  - el Rinoceronte va embistiendo y el Ajedrecista es la pieza del rey.
- **Revisión:** el dueño revisa cada lote de ilustraciones antes de pasarlas a la app. Si una no le gusta, se vuelve a generar.
- **En la app:** cada imagen se reduce a 600 × 800 y se guarda como WebP, de unos 100 KB, en `mobile/assets/cartas99/<nombre>.webp`.
  - Las 20 suman unos 2 MB.
  - Las imágenes originales quedan en el repo en `docs/design/cartas99/ilustraciones/`, como fuente.

## La carta

Un `<Canvas>` de Skia por carta, en coordenadas 280 × 400 con el mismo escudo de siempre (`cardPath`). Las capas van de atrás hacia adelante:

| Capa | Qué hace | Profundidad al inclinar |
|---|---|---|
| a. Aura de fondo | Sombreador de la familia con los colores de cada carta (c0 profundo, c1 principal, c2 luz): un degradado con nebulosa lenta (una sola fbm) y un motivo de partículas por carta: brasas, polvo dorado, chispas eléctricas, burbujas o niebla. | Leve |
| b. Ilustración | La imagen de la carta, mezclada en modo «screen»: el negro desaparece y la figura brilla sobre el aura. | Media (unos 8 px) |
| c. Brillo holográfico | Bandas finas dorado-arcoíris en diagonal. Su posición sigue la inclinación y su fuerza depende de la luz de la ilustración (el sombreador lee la imagen), así que brillan sobre la figura y no sobre el fondo. | Sigue la inclinación |
| d. Marco | Marco dorado nuevo y más trabajado: doble filo con ornamentos en las esquinas y en la punta del escudo. El metal brilla con la luz que sigue la inclinación (como `sheen` de las Prodigio, en dorado). | Fijo; lo que se mueve es la luz |
| e. Datos | Arriba a la izquierda, chicos: la media y la sigla de la posición (POR, DEF, MED, DEL). Abajo, sobre una placa oscura en degradado, el nombre de la carta en mayúsculas con un tamaño máximo; si no cabe en 200 de ancho, se achica. | Igual que en las Prodigio |
| f. Barrido | `GlintLayer` de las Prodigio: al inclinar rápido o cada 4,5 s. | — |

- **Sin «99» en la carta:** ni la insignia ni la línea «CARTA 99». La familia se reconoce por el marco.
- **Movimiento:** `useCardMotion` de las Prodigio (reloj, sensor, inclinación y barrido), más el giro 3D leve de `ProdigyFrame`.
- **Carta quieta:** con «reducir movimiento» o en listas, tiempo fijo y sin reloj ni sensor.
- **Dónde va animada:**
  - en la vitrina (la ficha);
  - en la carta abierta dentro de «Cartas 99»: al tocar una carta de la cuadrícula se ve grande y viva, con sus objetivos debajo;
  - en la pantalla de prueba.
- **Dónde va quieta:** en la cuadrícula de «Cartas 99» y en la plantilla del equipo.
- **Estados en la cuadrícula:** ganada a color completo; de su posición y no ganada, apagada (opacidad 0,55); de otra posición, más apagada (0,3).
- **Carta sin ilustración** (un código nuevo): se dibuja el aura y el marco sin figura, para que nada se rompa.

## Datos por carta (en la app)

Una tabla escrita a mano, `CARD99_LOOK`, con lo siguiente para cada código:

- título;
- posición;
- imagen;
- c0, c1 y c2;
- motivo del aura.

Reemplaza los datos generados desde los SVG. Los colores salen de la paleta aprobada en el lienzo (`P` de `build.py`), ajustados a cada ilustración.

## Qué pasa con lo ya hecho

- **Se quitan:**
  - el script `cards99Art.mjs` y los 20 archivos generados;
  - `Card99Canvas` y su sombreador de textura;
  - el `Card99Face` actual.
- **Se queda** la pantalla de prueba de la Tarea 4, que ahora muestra las cartas nuevas animadas.
- **Los SVG del lienzo** (`docs/design/cartas99/*.svg`) quedan como antecedente del diseño, marcados como reemplazados.
- **El resto del plan de la Parte 3 sigue igual:** la cuadrícula en «Cartas 99», la vitrina C99 y el cierre.

## Decisiones mías (para que el dueño las revise)

- Fondo negro y mezcla «screen» en lugar de recortar la figura. Evita el modelo de pago y da un brillo natural. Si en el teléfono la figura se ve muy transparente, se cambia a «lighten».
- Se mantiene el escudo de siempre como silueta de la carta.
- Se quita también la línea «CARTA 99», no solo la insignia.
- Las imágenes van en WebP a 600 × 800.
- Sin revelación al ganar la carta, por ahora.
- **La media que muestra la carta** es la media real del jugador dueño de la página, la misma que ya usa la pantalla «Cartas 99», en todas las cartas de la cuadrícula. Mientras carga o si falla, el lugar queda vacío. En la vitrina se usa la media de la ficha.
- **Orden de trabajo:**
  - Primero se arma la carta completa (aura, figura, brillo, marco y datos) con las ilustraciones que ya existen y se revisa en el iPhone con la pantalla de prueba. Ese visto bueno cubre también el marco, el aura y el brillo, no solo el dibujo.
  - Después se suman las demás ilustraciones a medida que haya créditos.
  - La cuadrícula y la vitrina se pueden construir con la carta sin ilustración. El trabajo no se da por terminado hasta que estén las 20.
- **Fluidez:** se aplica la misma regla de las Prodigio, una sola carta viva a la vez. Lo medimos en el iPhone del dueño. Si se traba, primero se baja el costo del brillo (por ejemplo, leer la imagen a menor resolución).
- **Plan:** se escribe un plan nuevo para el rediseño, que incluye quitar lo anterior. Reemplaza las Tareas 1 a 3 del plan de la Parte 3. Las Tareas 5 y 6 de ese plan pasan al nuevo.

## Ilustraciones hechas

`docs/design/cartas99/ilustraciones/`: `leon.png`, `cabra.png`, `androide.png` (las muestras aprobadas) , `lobo.png`, `pulpo.png` y `tortuga.png`, todas de 896 × 1200 con fondo negro. Los textos de los pedidos van en `prompts.md`, en la misma carpeta.

## Pruebas y revisión

- **Pruebas de jest:**
  - las 20 cartas tienen su imagen y su tabla completa;
  - la carta quieta no usa el reloj ni el sensor;
  - el nombre más largo se achica y no pasa de 200;
  - sin ilustración la carta igual se dibuja;
  - no aparece ningún «99».
- **Revisión del dueño en el iPhone:**
  - con la pantalla de prueba, primero las 3 muestras y después las 20;
  - al final, la pantalla «Cartas 99» y la vitrina.

## Cambio del 06/12: siluetas negras en lugar de ilustraciones a color

En la revisión en el iPhone el dueño pidió cambiar la figura: **solo la silueta negra, sin ocupar toda la carta, como en el lienzo**.

- **Lo que se probó y se descartó:**
  - Sacar la silueta automáticamente de las ilustraciones a color: los halos y las chispas se juntan y la figura queda como una mancha.
  - Siluetas vectoriales dibujadas a mano: el dueño prefirió las de Figma.
- **Lo elegido:** 20 siluetas generadas con la IA de imágenes de Figma, aprobadas por el dueño. La Cabra se rehízo con barba corta, a pedido suyo.
  - Fuente: `docs/design/cartas99/siluetas/<nombre>.png`, negro sobre blanco. Los pedidos están en `prompts.md`, en la misma carpeta.
  - Las ilustraciones a color de `docs/design/cartas99/ilustraciones/` quedan como antecedente.
- **En la app:** `mobile/assets/cartas99/<nombre>.png`, de 480 × 640, con transparencia: la figura es opaca y el fondo transparente. Las 20 cartas tienen silueta.
- **Capas nuevas de la figura** (en lugar de la capa b y de la capa c de la tabla de arriba):
  - La silueta va en una caja de 172 × 229 en (54, 56), como en el lienzo, con el mismo paralaje.
  - Detrás va un resplandor del color c2 de la carta: la misma silueta teñida y desenfocada.
  - El brillo holográfico se aplica solo sobre la silueta y usa su transparencia en lugar de la luz de la imagen. Sigue con un alfa de 0,35 como máximo.
- **El Coloso:** su fondo pasa a ser oscuro (c0 `#1E1D1A`, c2 `#E4E1DA`), para que la media y la posición se lean.

## Cambio del 06/12 (2): carta fija con fondo de carboncillo

Al verlas en el iPhone, el dueño pidió:

- **Sin brillo y sin animación.** El brillo hacía parecer que la carta estaba dentro de una vitrina. Se quitan el aura animada, el brillo holográfico, el resplandor alrededor de la silueta, el barrido, el paralaje y el giro 3D. La carta no usa reloj ni sensor.
- **El marco se queda** como estaba, con el oro congelado (el mismo sombreador, con tiempo e inclinación en cero).
- **Fondo de carboncillo oscuro y rasposo:** gris carbón apenas teñido con el color profundo de cada carta, manchas de difuminado, trazos diagonales y grano fino. Es un poco más claro detrás de la figura para que la silueta negra se lea.
- **Texto como las demás láminas:** media grande arriba a la izquierda, la sigla debajo en el color de la carta y el título centrado abajo, achicado hasta caber entre los adornos del marco (ancho máximo 180, de 30 a 14 puntos).
- La silueta queda un poco más chica (156 × 208, desde x 62, y 74) para no chocar con la media.

## Cambio del 06/12 (3): texto en el negro de la silueta

- Media, sigla y nombre van en el negro de la silueta (`#0A0703`), con un filo claro tenue para que se lean sobre el carboncillo, y más chicos: media 40, sigla 16 y nombre de 22 a 12 puntos.
- El nombre va sin artículo («LEÓN», no «EL LEÓN»). La Cabra dice **GOAT** y la Tortuga Guerrera dice **SAMURÁI**. Solo cambia lo que se lee en la carta: el título del catálogo y la etiqueta para el lector de pantalla siguen iguales.
- Se quita la franja oscura de abajo, que tapaba el nombre negro.

## Cambio del 06/12 (4): reverso igual al diseño

Cuando la Carta 99 está en la vitrina, su reverso (la ficha completa, y el reverso de la carta chica) lleva el mismo fondo de carboncillo y el mismo marco dorado del frente, sin silueta ni datos de la carta. La letra del reverso es dorada clara (`#F2E6C4`), porque la ficha tiene mucho texto chico y el negro no se leería sobre el carboncillo.
- Ajuste del dueño: en el reverso de la Carta 99 la ficha va más adentro (margen 30, abajo 84) y con letra más chica, para no salirse del escudo. Se muestran hasta 3 insignias y los resultados de los últimos partidos van en el negro de la silueta con letra dorada clara.
- Ajuste del dueño: el marco de las Cartas 99 (frente y reverso) va sin los adornos de las esquinas ni de la punta; quedan solo los dos bordes dorados.
