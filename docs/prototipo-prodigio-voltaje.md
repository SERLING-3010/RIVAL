# Prototipo: carta «Voltaje» de la familia «Prodigios»

Prototipo desechable (spike) para juzgar en un iPhone real, con Expo Go, una carta animada de nivel
«juego deportivo premium». Datos fijos, sin backend. Código aislado en `mobile/src/ui/prodigy/` y
`mobile/src/ui/screens/ProdigyDemoScreen.tsx`. Sin paquetes nuevos: Skia 2.14 y Reanimated 4.7.

## Cómo abrirlo

1. `cd mobile && npx expo start` y abrir el proyecto en Expo Go.
2. Iniciar sesión → «Láminas de leyenda» → botón «Probar Prodigio Voltaje» (arriba).
3. En la pantalla «Prueba: Prodigio Voltaje»: fichas Héroe / Villano, la carta (300 px) y
   «Ver revelación».

## Capas (un solo `<Canvas>` de Skia, 280×400 escalado, recortado con la silueta)

| Capa | Qué hace | Paralaje |
|---|---|---|
| a. Tormenta (`shaders/storm.ts`) | Campo tormentoso con fbm de dominio deformado (3 fbm por píxel); sus isolíneas son venas eléctricas que reptan. Núcleo brillante que late, 6 rayos radiales con una rama cada uno que avanzan y vuelven a caer, destello doble cada 2,8 s. | Leve (dentro del sombreador) |
| b. Chispas (`shaders/sparks.ts`) | Cientos de chispas en la GPU: dos rejillas de celdas (15 px y 9 px) que suben; cada celda decide por hash si tiene chispa, con su fase, vaivén, caída leve y desvanecido. Mezcla «screen», más densas abajo. | Media (22 y 12 px por rad) |
| c. Marco (`shaders/sheen.ts`) | Trazo de 10 px sobre la silueta con metal cepillado y brillo holográfico: la banda de luz y el tono del arcoíris siguen la inclinación; un pulso eléctrico lo recorre. | Fijo: la luz es lo que se mueve |
| d. Barrido (`GlintLayer.tsx`) | Franja blanca diagonal que cruza la carta al inclinar rápido (> 1,4 rad/s) o cada 4,5 s. | — |
| e. Datos (`DataLayer.tsx`) | «95», «DC», «VOLTAJE», «HÉROE»/«VILLANO», «PRODIGIO» y dos líneas de estadísticas, con texto de Skia y contorno oscuro. | La mayor (14 px) |

Además, toda la carta gira hasta ±8° en 3D siguiendo la inclinación (`ProdigyCard.tsx`).

**Inclinación** (`useCardMotion.ts`): sensor de gravedad de Reanimated, leído en el hilo de UI. Se
mide contra una postura de reposo que se adapta en ~2 s (reacciona a cómo mueves el teléfono, no a
cómo lo sostienes), limitada a ±0,5 rad y suavizada. Sin datos del sensor (simulador) hay un vaivén
lento automático; con «Reducir movimiento» la carta queda quieta.

**Revelación** (`useReveal.ts`, `RevealStage.tsx`, ~2,5 s): oscurecer → túnel de luz con destello
(`shaders/burst.ts`) → la carta gira de 90° a 0° con resorte y crece de 0,6 a 1 con rebote → las
capas de energía se encienden (uniforme `ignite` 0→1) → vuelve la luz.

## Qué mirar en el teléfono

- Fluidez: que no baje de 60 fps (sobre todo en la revelación y al inclinar).
- Que la luz del marco «rebote» al inclinar y que los datos floten por delante del fondo.
- Legibilidad del texto sobre los rayos en Héroe (azul) y Villano (rojo).
- Si los rayos se sienten eléctricos (ramas, re-caídas, destello) o demasiado ruidosos.
- Sentido de la inclinación: si la carta gira «al revés», se invierte un signo.
- Temperatura del teléfono tras un par de minutos con la pantalla abierta.

## Límites conocidos

- [POR VERIFICAR] Rendimiento y aspecto real: solo se verificó que los 4 sombreadores compilan en
  CanvasKit (jest) y que `tsc` y la suite pasan; no se ha visto en un dispositivo.
- [SUPUESTO] El signo de los ejes de gravedad puede diferir entre iOS y Android; el giro puede salir
  invertido en un eje.
- La revelación usa un segundo lienzo (la ráfaga) detrás de la carta; solo se redibuja mientras
  corre la ráfaga.
- Fuente del sistema (Avenir Next Condensed en iOS); en Android, `sans-serif-condensed`.
- Datos fijos, sin accesibilidad completa (la carta se anuncia como «Carta Voltaje, HÉROE»).
- Es un spike: si se aprueba, hay que integrarlo con datos reales, pruebas de capas y revisión de
  rendimiento antes de usarlo en producción.

## Verificación

- `npx tsc --noEmit`: sin errores. [VERIFICADO EN ENTORNO]
- `npm test`: node 107/107 y jest 39 suites / 149 pruebas (nueva: `__tests__/ProdigyDemo.test.tsx`,
  compila los 4 sombreadores y cambia Héroe/Villano). [VERIFICADO EN ENTORNO]
