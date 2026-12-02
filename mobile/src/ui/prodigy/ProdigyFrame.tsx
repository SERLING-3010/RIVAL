// Marco animado de la carta Prodigio: además del paralaje interno de cada capa, toda la carta gira un
// poco en 3D siguiendo la inclinación, y la revelación la gira y la escala.
// Como en las láminas de leyenda, hay dos componentes: el vivo (reloj de Skia + sensor de gravedad)
// y el quieto (`still` o «reducir movimiento»), que no se suscribe a nada por fotograma.
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import type { Resolved } from './cardData';
import { ProdigyCanvas } from './ProdigyCanvas';
import type { Reveal } from './useReveal';
import { useLiveMotion, useStillMotion } from './useCardMotion';
import type { CardMotion } from './useCardMotion';

type Props = { width: number; card: Resolved; reveal: Reveal };

const TILT_DEG = 16; // grados de giro de la carta por rad de inclinación

function Framed({ width, card, reveal, motion }: Props & { motion: CardMotion }) {
  const { tiltX, tiltY } = motion;
  const style = useAnimatedStyle(() => ({
    opacity: reveal.opacity.value,
    transform: [
      { perspective: 900 },
      { rotateY: `${reveal.flip.value + tiltX.value * TILT_DEG}deg` },
      { rotateX: `${-tiltY.value * TILT_DEG}deg` },
      { scale: reveal.scale.value },
    ],
  }));
  return (
    <Animated.View style={style}>
      <ProdigyCanvas width={width} card={card} motion={motion} ignite={reveal.ignite} />
    </Animated.View>
  );
}

function AnimatedProdigyFrame(props: Props) {
  return <Framed {...props} motion={useLiveMotion()} />;
}

function StillProdigyFrame(props: Props) {
  return <Framed {...props} motion={useStillMotion()} />;
}

export function ProdigyFrame({ still = false, ...props }: Props & { still?: boolean }) {
  const reduceMotion = useReducedMotion();
  return still || reduceMotion ? <StillProdigyFrame {...props} /> : <AnimatedProdigyFrame {...props} />;
}
