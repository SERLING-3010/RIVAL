// Secuencia de revelación («walkout» 2D, ~2,5 s) con Reanimated:
//   0,00 s  la escena se oscurece y la carta desaparece (girada 90°, al 60 %);
//   0,20 s  ráfaga: túnel de luz y destello (burst 0→1 en 1 s);
//   0,90 s  la carta gira de 90° a 0° con resorte y crece de 0,6 a 1 con rebote;
//   1,50 s  las capas de energía se encienden (ignite 0→1);
//   2,10 s  la oscuridad se retira.
// Con «reducir movimiento» la carta queda directamente en su estado final.
// Al terminar (o enseguida, sin movimiento) se llama a onRevealed en el hilo de JS.
// Con movimiento, los valores nacen ya en el punto de partida (carta oculta): así la carta terminada no
// asoma un fotograma antes de que play arranque.
import { useCallback, useEffect, useRef } from 'react';
import {
  Easing,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export type Reveal = {
  flip: SharedValue<number>; // grados en Y
  scale: SharedValue<number>;
  opacity: SharedValue<number>;
  dark: SharedValue<number>; // opacidad del velo negro
  burst: SharedValue<number>; // avance de la ráfaga (0 y 1 = invisible)
  ignite: SharedValue<number>; // intensidad de las capas de energía
  play: () => void;
};

const CARD_AT = 900;

export function useReveal(reduceMotion: boolean, onRevealed?: () => void): Reveal {
  const flip = useSharedValue(reduceMotion ? 0 : 90);
  const scale = useSharedValue(reduceMotion ? 1 : 0.6);
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const dark = useSharedValue(0);
  const burst = useSharedValue(0);
  const ignite = useSharedValue(reduceMotion ? 1 : 0);
  // El aviso se guarda en una ref: cambiarlo no rehace play ni la animación en curso.
  const notify = useRef(onRevealed);
  useEffect(() => {
    notify.current = onRevealed;
  }, [onRevealed]);
  const done = useCallback(() => notify.current?.(), []);

  const play = useCallback(() => {
    if (reduceMotion) {
      flip.value = 0;
      scale.value = 1;
      opacity.value = 1;
      dark.value = 0;
      burst.value = 0;
      ignite.value = 1;
      done();
      return;
    }
    flip.value = 90;
    scale.value = 0.6;
    opacity.value = 0;
    burst.value = 0;
    ignite.value = 0;
    dark.value = withSequence(
      withTiming(1, { duration: 200 }),
      withDelay(
        1900,
        withTiming(0, { duration: 450 }, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(done);
        }),
      ),
    );
    burst.value = withSequence(
      withDelay(200, withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) })),
      withTiming(0, { duration: 0 }),
    );
    opacity.value = withDelay(CARD_AT, withTiming(1, { duration: 120 }));
    flip.value = withDelay(CARD_AT, withSpring(0, { damping: 11, stiffness: 90 }));
    scale.value = withDelay(CARD_AT, withSpring(1, { damping: 7, stiffness: 120 }));
    ignite.value = withDelay(1500, withTiming(1, { duration: 900, easing: Easing.in(Easing.quad) }));
  }, [reduceMotion, flip, scale, opacity, dark, burst, ignite, done]);

  return { flip, scale, opacity, dark, burst, ignite, play };
}
