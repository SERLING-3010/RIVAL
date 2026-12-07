# Cartas animadas en la GPU (diseño)

Fecha: 02/12/2026. Estado: enfoque aprobado por el dueño («ok adelante»).

## Para qué

El dueño quiere que todas las cartas de RIVAL tengan animaciones de vanguardia, como las láminas de leyenda y las Prodigio, pero **sin el movimiento del teléfono** (sin sensor).

Lo que se probó y se decidió:

- **El motor completo de las Prodigio** (marco, partículas y destello encima) **no** se usa en las demás cartas. En En Llamas, el dueño prefirió el diseño anterior.
- **Cada carta lleva su propio fondo animado en la GPU** (un sombreador Skia), a partir de su diseño del lienzo y con una animación propia. Se probó con Rubí y el dueño lo aprobó: facetas, fuego interior, una trama de hexágonos pequeños que capta la luz, la franja de luz y destellos.
- **Las láminas de leyenda** conservan la silueta del lienzo, sin caja alrededor. Titán quedó sin grietas y Eclipse se rehízo.

## Enfoque elegido: por familia

Se hacen todos los diseños de una familia de una vez. Se muestran en una pantalla de prueba en lista (al tocar una carta, se anima) y el dueño los revisa en el iPhone. Cuando aprueba la familia, se activa en toda la app.

Se descartaron:
- **carta por carta:** unas 65 rondas de revisión;
- **un solo sombreador** que cambia solo los colores: todas las cartas se verían iguales.

**Orden:**
1. gemas especiales (15, Rubí incluida);
2. básicas (4);
3. evento (11);
4. hazaña (31);
5. cartas del DT (Pizarra).

## Reglas

- Cada sombreador sigue la convención de uniformes de las láminas (`time`, `resolution`, `c0`, `c1`, `c2`) y se recorta con la forma de carta de su familia.
- Si el diseño del lienzo tiene marco (dorado, blanco, neón o el que gira), el sombreador lo dibuja.
- El texto de la carta no cambia (`CardFront`), así que el fondo debe mantener la claridad del lienzo para que la tinta se lea.
- Solo se anima una carta a la vez: la grande de la ficha o la abierta. La plantilla, el álbum y las vistas previas van quietas, y con «reducir movimiento» todas van quietas.
- La versión SVG queda como respaldo mientras una familia no esté aprobada, o si el sombreador no compila.
- Cada sombreador tiene una prueba que lo compila en CanvasKit.

## Pasos por familia

1. Sombreadores de la familia y prueba de compilación.
2. Pantalla de prueba con la familia (botón temporal).
3. Revisión del dueño en el iPhone y ajustes.
4. Activar la familia en la app, quitar la pantalla de prueba, correr las pruebas y hacer el commit.
