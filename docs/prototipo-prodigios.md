# Prototipo: cartas de la familia «Prodigios»

Prototipo desechable (spike) para juzgar en un iPhone real, con Expo Go, las cartas animadas de nivel
«juego deportivo premium» de los seis poderes, cada uno en Héroe y Villano. Datos fijos, sin
backend. Código aislado en `mobile/src/ui/prodigy/` y `mobile/src/ui/screens/ProdigyDemoScreen.tsx`.
Sin paquetes nuevos: Skia 2.14 y Reanimated 4.7. Voltaje fue el primero y el aprobado; los otros
cinco reutilizan todas sus capas y solo cambian fondo, partículas y colores.

## Cómo abrirlo

1. `cd mobile && npx expo start` y abrir el proyecto en Expo Go.
2. Iniciar sesión → «Láminas de leyenda» → botón «Probar Prodigios» (arriba).
3. En la pantalla «Prueba: Prodigios»: fichas de poder (Voltaje, Escarcha, Brasa, Ceniza, Neón,
   Hormigón), fichas Héroe / Villano, una carta grande (300 px) y «Ver revelación», que funciona con
   cualquier poder.

## Estructura

- `powers.ts`: definición de cada poder (`PowerDef`): clave, nombre, título, media, posición,
  estadísticas, SkSL de fondo, SkSL de partículas y, por karma, colores c0 (profundo), c1
  (principal), c2 (núcleo) y contorno del texto.
- Capas compartidas, sin duplicar: inclinación y paralaje (`useCardMotion.ts`), marco metálico
  holográfico (`shaders/sheen.ts`), barrido de brillo (`GlintLayer.tsx`), datos (`DataLayer.tsx`),
  giro 3D (`ProdigyCard.tsx`) y revelación (`useReveal.ts`, `RevealStage.tsx`, `shaders/burst.ts`).
- Cada fondo recibe `time`, `resolution`, `tilt`, `ignite`, `c0`, `c1`, `c2` y termina con el mismo
  cierre (`FINISH` en `shaders/common.ts`: apagado por `ignite`, viñeta y compresión de luces).
  Cada campo de partículas recibe lo mismo salvo `c0` y se mezcla en «screen».
- Cada fondo usa como mucho 3 fbm por píxel; las partículas no usan fbm.

## Los poderes

| Poder (media) | Fondo | Partículas |
|---|---|---|
| Voltaje (95) `storm.ts`, `sparks.ts` | Tormenta con fbm deformado, venas eléctricas, núcleo que late, 6 rayos ramificados y destello doble cada 2,8 s. | Chispas que suben en dos rejillas, con vaivén y caída leve. |
| Escarcha (95) `escarcha.ts` | Neblina de ventisca en diagonal; escarcha que trepa desde los bordes como en vidrio helado (helechos de ruido estriado y un filo brillante). Copo central de 6 brazos con ramas a 60° y placa hexagonal: crece, refracta (facetas que cambian con la inclinación, arcoíris), destella en las puntas y renace cada 8 s. | Nieve empujada por el viento en diagonal, con ráfagas, en tres profundidades; algunos copos titilan. |
| Brasa (96) `brasa.ts` | Costra de roca oscura con venas de lava (fbm de dominio deformado) que laten y fluyen; el aire tiembla por el calor; cada 3,2 s una onda expansiva sale del núcleo, deforma el espacio y enciende las venas. | Chispas que estallan hacia afuera desde el núcleo (estelas cortas con gravedad leve) y brasas que suben ondulando y parpadean. |
| Ceniza (96) `ceniza.ts` | Humo que sube enroscándose, con volumen (segunda muestra hacia la luz); resplandor de brasa bajo el humo, motas incandescentes y bordes de la carta que se queman y se rehacen con un filo encendido. Villano: humo negro; las brasas rojas y el núcleo llevan la luz. | Copos de ceniza que suben girando en remolinos; algunos arden y se consumen. |
| Neón (97) `neon.ts` | Pared oscura con neblina y líneas de barrido; sello de tubos nítidos (anillo, triángulo, rombo y tubos laterales) con zumbido y apagones breves; estelas que recorren el anillo en sentidos opuestos y suben por los laterales; franja cromática que se abre con la inclinación. | Estelas cortas y muy rápidas que cruzan en horizontal por carriles, hacia ambos lados. |
| Hormigón (97) `hormigon.ts` | Concreto rugoso con poros; cada 4 s cinco losas brotan desde abajo con rebote, la imagen tiembla, se abre una telaraña de grietas brillantes desde el impacto y se levanta polvo que se asienta; al final las losas se hunden. | Trozos pesados y angulosos lanzados hacia arriba en el impacto, que giran y caen con gravedad (mismo ciclo de 4 s). |

## Capas comunes (un solo `<Canvas>` de Skia, 280×400 escalado, recortado con la silueta)

| Capa | Qué hace | Paralaje |
|---|---|---|
| a. Fondo del poder | Ver tabla anterior. | Leve (dentro del sombreador) |
| b. Partículas del poder | Ver tabla anterior; mezcla «screen». | Media (6–26 px por rad según la capa) |
| c. Marco (`shaders/sheen.ts`) | Metal cepillado con brillo holográfico que sigue la inclinación y un pulso que lo recorre. | Fijo: la luz es lo que se mueve |
| d. Barrido (`GlintLayer.tsx`) | Franja blanca diagonal al inclinar rápido (> 1,4 rad/s) o cada 4,5 s. | — |
| e. Datos (`DataLayer.tsx`) | Media, posición, poder, karma, «PRODIGIO» y dos líneas de estadísticas, con contorno oscuro. | La mayor (14 px) |

**Inclinación** (`useCardMotion.ts`): sensor de gravedad de Reanimated en el hilo de UI, medido
contra una postura de reposo que se adapta en ~2 s, limitado a ±0,5 rad y suavizado. Sin sensor
(simulador) hay un vaivén automático; con «Reducir movimiento» la carta queda quieta.

**Revelación** (~2,5 s): oscurecer → túnel de luz con destello en los colores del poder → la carta
gira de 90° a 0° con resorte y crece de 0,6 a 1 → las capas se encienden (`ignite` 0→1) → vuelve la luz.

## Qué mirar en el teléfono

- Fluidez: que no baje de 60 fps en ningún poder, sobre todo Neón (evalúa el sello 3 veces por la
  franja cromática) y Hormigón (20 trozos por píxel en las partículas).
- Que cada poder se distinga a primera vista y por el movimiento de sus partículas.
- Legibilidad del texto en cada karma, en especial Escarcha Héroe (fondo claro en el copo),
  Hormigón Héroe (losas claras) y Ceniza Villano (humo negro).
- Escarcha: que el copo se vea facetado y nítido y que la escarcha parezca vidrio helado.
- Brasa: que la onda expansiva se note sin marear; Hormigón: que el temblor del impacto no moleste.
- Temperatura del teléfono tras un par de minutos con la pantalla abierta.

## Límites conocidos

- [POR VERIFICAR] Aspecto y rendimiento reales de los cinco poderes nuevos: solo se verificó que
  compilan en CanvasKit (jest); no se han visto en pantalla ni en un dispositivo.
- [SUPUESTO] El signo de los ejes de gravedad puede diferir entre iOS y Android.
- Cambiar de poder recompila sus dos sombreadores (un instante la primera vez).
- Datos y estadísticas inventados; Hormigón usa estadísticas de portero.
- Es un spike: si se aprueba, hay que integrarlo con datos reales, pruebas de capas y revisión de
  rendimiento antes de usarlo en producción.

## Verificación

- `npx tsc --noEmit`: sin errores. [VERIFICADO EN ENTORNO]
- `npm test`: node 107/107 y jest 39 suites / 161 pruebas. `__tests__/ProdigyDemo.test.tsx` compila
  los 12 sombreadores de poder y los 2 compartidos, cambia Héroe/Villano y recorre las seis fichas de
  poder comprobando la etiqueta accesible de la carta. [VERIFICADO EN ENTORNO]
