# Cartas «Prodigios»: componentes definitivos

Componentes de producción de las cartas Prodigio (siete poderes, cada uno en Héroe y Villano), con
los datos reales del jugador. El aspecto es el del prototipo que el dueño aprobó en su iPhone: un
solo `<Canvas>` de Skia por carta, paralaje 2,5D con el sensor de gravedad, brillo del marco que
sigue la inclinación, partículas en sombreadores de GPU, barrido de brillo, texto de Skia y
secuencia de revelación. Código en `mobile/src/ui/prodigy/`. Sin paquetes nuevos: Skia 2.14 y
Reanimated 4.7. La pantalla de prueba («Probar Prodigios», `ProdigyDemoScreen`) ya no existe.

## Uso

```tsx
<ProdigyCard
  power="voltaje"          // PowerKey (PRODIGY_POWER traduce el código del backend)
  karma={page.karma.side}  // KarmaSide del dominio: 'HEROE' | 'VILLANO'; el color sigue al karma actual
  media={96}
  position="DC"
  name="Ana Ruiz"
  stats={['VEL 97', 'REG 93', 'TIR 91', 'PAS 88', 'FÍS 84', 'DEF 52']}
  width={300}              // opcional; por defecto 280. El alto sale de la proporción 280×400
  still                    // opcional: fotograma fijo para listas
  onRevealed={marcarVista} // opcional: la carta se revela al montarse y avisa al terminar
/>
```

- **Datos:** la media y la posición van arriba a la izquierda; el nombre (en mayúsculas) debajo del
  título del poder; las estadísticas se agrupan de a tres por línea («VEL 97 · REG 93 · TIR 91»),
  como mucho dos líneas (`statLines`).
- **Accesibilidad:** el lienzo se anuncia como «Carta Prodigio Voltaje, Héroe: Ana Ruiz, media 96, DC».
- **Karma:** hay un solo tipo, el del dominio (`KarmaSide` en `src/domain/prodigyModels.ts`, que
  también usa `Karma.side`). `palette.ts` solo decide cómo se ve cada lado (`KARMA_TAG`, `KARMA_WORD`).

## Carta viva y carta quieta

Igual que `LegendCanvas` (`StillLegendCanvas` / `AnimatedLegendCanvas`), `ProdigyFrame.tsx` tiene
dos componentes:

- `AnimatedProdigyFrame`: `useLiveMotion` (reloj de Skia, `useAnimatedSensor` de gravedad y un
  `useFrameCallback` para inclinación y brillo).
- `StillProdigyFrame`: con `still` o con «Reducir movimiento». Tiempo fijo (2,5 s), sin inclinación
  ni brillo; no llama a `useClock` ni a `useAnimatedSensor`, así que nada corre por fotograma.

## Revelación

- `useReveal(reduceMotion, onRevealed?)` crea la secuencia y su `play()`; al terminar llama a
  `onRevealed` en el hilo de JS (con «Reducir movimiento», enseguida y sin animar).
- `RevealStage` recibe las mismas props que la carta (salvo `onRevealed`) y un `reveal`: dibuja el
  velo, la ráfaga y la carta. Quien lo usa decide cuándo llamar a `play()` (Tarea 8: cartas ganadas).
- `ProdigyCard` con `onRevealed` hace eso mismo por su cuenta: monta el escenario y llama a `play()`
  una vez al montarse.

## Estructura

- `cardData.ts`: props públicas (`ProdigyCardProps`), `statLines` y `resolveCard` (poder, aspecto
  del karma, textos y etiqueta accesible).
- `powers.ts`: por poder (`PowerDef`) clave, nombre, título, SkSL de fondo, SkSL de partículas y,
  por lado, colores c0 (profundo), c1 (principal), c2 (núcleo) y contorno del texto.
- `ProdigyCard.tsx` (pública) → `ProdigyFrame.tsx` (giro 3D, viva o quieta) → `ProdigyCanvas.tsx`
  (lienzo único) → `DataLayer.tsx`, `GlintLayer.tsx`.
- Movimiento: `useCardMotion.ts`; revelación: `useReveal.ts`, `RevealStage.tsx`, `shaders/burst.ts`.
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
| Ceniza (96) `ceniza.ts` | La carta arde como papel en ciclos de 6,5 s: un frente de borde orgánico (fbm) avanza desde los bordes y desde abajo, y se abren focos sueltos por dentro (fbm). En el frente, un filo fino incandescente (color de núcleo → brasa); detrás, papel carbonizado con textura de ceniza y brasas que laten; más adentro, agujeros que dejan ver un fondo más oscuro. Delante del frente el papel se tuesta. Luego el frente retrocede y la carta se restaura. Respaldo oscuro suave detrás de los datos. Héroe: brillo naranja y dorado con ceniza clara; Villano: carbón negro con filo y brasas rojas. | Copos de ceniza que se desprenden de la zona quemada (se evalúa el mismo frente, sin fbm) y suben girando; los que nacen junto al frente arden y se consumen. |
| Neón (97) `neon.ts` | Pared oscura con neblina y líneas de barrido; sello de tubos nítidos (anillo, triángulo, rombo y tubos laterales) con zumbido y apagones breves; estelas que recorren el anillo en sentidos opuestos y suben por los laterales; franja cromática que se abre con la inclinación. | Estelas cortas y muy rápidas que cruzan en horizontal por carriles, hacia ambos lados. |
| Hormigón (97) `hormigon.ts`, `hexfield.ts` | Campo de columnas hexagonales de piedra (tipo basalto) en falso 3D visto desde arriba: cada columna sube y baja como una ola con su fase, y ~28 % golpean hacia arriba cada 3 s. La cara superior se desplaza hacia arriba según la altura y deja ver las paredes laterales, más oscuras hacia la base (oclusión); cara superior con textura de concreto (fbm) y bisel iluminado desde arriba a la izquierda, con la luz siguiendo la inclinación. Por píxel solo se miran 3 celdas en vertical (y 7 para el polvo), sin recorrer la rejilla. Bocanadas de polvo (fbm) al golpear. Héroe: arenisca y concreto cálido con luz dorada; Villano: pizarra oscura con juntas rojas encendidas (las juntas brillan más cuanto más oscura es la piedra). | Esquirlas angulosas que saltan de cada golpe, giran y caen con gravedad, y pequeñas bocanadas de polvo (6 celdas candidatas por píxel). |
| Holograma (97) `holograma.ts`, `hologramForm.ts` | Proyección de luz sólida (ciclo de 6 s): cono de proyector desde abajo con polvo en el haz, neblina, líneas de exploración y una banda que sube. Una figura de líneas de luz se dibuja de abajo arriba tras una línea de barrido, se sostiene y parpadea al apagarse. Desfase cromático RGB (se abre con la inclinación y en los fallos), fallos de bloques que desgarran filas o pixelan la figura y se rehacen, y chispas de ruido de datos. Héroe (verde y azul): alas de luz con dos filas de plumas y una espada. Villano (rojo y amarillo): cuernos aserrados, corona dentada, ojos rasgados y garras. La figura se elige por el color principal (verde o rojo), sin uniforme nuevo. Diseño original. | Píxeles cuadrados que suben a saltos de 2 px y parpadean; los que pasan por la figura «encajan» y brillan con el color secundario. |

## Capas comunes (un solo `<Canvas>` de Skia, 280×400 escalado, recortado con la silueta)

| Capa | Qué hace | Paralaje |
|---|---|---|
| a. Fondo del poder | Ver tabla anterior. | Leve (dentro del sombreador) |
| b. Partículas del poder | Ver tabla anterior; mezcla «screen». | Media (6–26 px por rad según la capa) |
| c. Marco (`shaders/sheen.ts`) | Metal cepillado con brillo holográfico que sigue la inclinación y un pulso que lo recorre. | Fijo: la luz es lo que se mueve |
| d. Barrido (`GlintLayer.tsx`) | Franja blanca diagonal al inclinar rápido (> 1,4 rad/s) o cada 4,5 s. | — |
| e. Datos (`DataLayer.tsx`) | Media, posición, poder, karma, nombre del jugador y hasta dos líneas de estadísticas, con contorno oscuro. Un texto más ancho que la carta se achica. | La mayor (14 px) |

**Inclinación** (`useCardMotion.ts`): sensor de gravedad de Reanimated en el hilo de UI, medido
contra una postura de reposo que se adapta en ~2 s, limitado a ±0,5 rad y suavizado. Sin sensor
(simulador) hay un vaivén automático. El tiempo de los sombreadores sale del reloj de Skia
(`useClock`). Reloj y sensor solo existen en la carta viva.

**Revelación** (~2,5 s): oscurecer → túnel de luz con destello en los colores del poder → la carta
gira de 90° a 0° con resorte y crece de 0,6 a 1 → las capas se encienden (`ignite` 0→1) → vuelve la luz.

## Límites conocidos

- [SUPUESTO] El signo de los ejes de gravedad puede diferir entre iOS y Android.
- Cambiar de poder recompila sus dos sombreadores (un instante la primera vez); en una lista con
  varias cartas cada una compila los suyos.
- [POR VERIFICAR] En jest no hay fuentes del sistema: la capa de datos no dibuja texto en las
  pruebas, así que la posición del nombre real y de las estadísticas solo se ve en el teléfono.
- [POR VERIFICAR] Rendimiento con varias cartas vivas a la vez en pantalla: conviene `still` en listas.
- Hormigón: si dos paredes coinciden en un rincón entre muestras, puede faltar una astilla de pared;
  las esquirlas que salen de su columna pueden quedar recortadas en el borde de la celda.

## Verificación

- `npx tsc --noEmit`: sin errores. [VERIFICADO EN ENTORNO]
- `npm test`: node 111/111 y jest 40 suites / 181 pruebas. [VERIFICADO EN ENTORNO]
  - `__tests__/ProdigyShaders.test.tsx`: compilan los 14 sombreadores de poder (distintos) y los 2 compartidos.
  - `__tests__/ProdigyCard.test.tsx`: con «reducir movimiento» o `still` no se llama a `useClock` ni a
    `useAnimatedSensor` y la carta animada sí (control); las 14 combinaciones poder × karma se
    dibujan con su etiqueta; la revelación avisa con `onRevealed`; `RevealStage` funciona con las
    props nuevas; `statLines`.
