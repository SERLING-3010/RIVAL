// Carta Prodigio Voltaje con su movimiento: además del paralaje interno de cada capa, toda la
// carta gira un poco en 3D siguiendo la inclinación, y la revelación la gira y la escala.
// Con «reducir movimiento» se usa la variante quieta (sin sensor ni reloj).
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import type { KarmaLook } from './palette';
import { ProdigyCanvas } from './ProdigyCanvas';
import type { Reveal } from './useReveal';
import { useLiveMotion, useStillMotion } from './useCardMotion';
import type { CardMotion } from './useCardMotion';

type Props = { width: number; look: KarmaLook; reveal: Reveal };

const TILT_DEG = 16; // grados de giro de la carta por rad de inclinación

function Framed({ width, look, reveal, motion }: Props & { motion: CardMotion }) {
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
      <ProdigyCanvas width={width} look={look} motion={motion} ignite={reveal.ignite} />
    </Animated.View>
  );
}

function LiveCard(props: Props) {
  return <Framed {...props} motion={useLiveMotion()} />;
}

function StillCard(props: Props) {
  return <Framed {...props} motion={useStillMotion()} />;
}

export function ProdigyCard(props: Props) {
  const reduceMotion = useReducedMotion();
  return reduceMotion ? <StillCard {...props} /> : <LiveCard {...props} />;
}
