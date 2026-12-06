// Carta 99 pública: una carta de colección dibujada en un solo lienzo de Skia, con giro 3D según
// la inclinación del teléfono. Viva (reloj de Skia + sensor) o quieta (`still` o «reducir movimiento»):
// la quieta no llama a useClock ni a useAnimatedSensor, así no registra nada por fotograma.
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import type { Position99 } from '../../domain/cards99Models';
import { BASE_W } from '../prodigy/palette';
import { useLiveMotion, useStillMotion } from '../prodigy/useCardMotion';
import type { CardMotion } from '../prodigy/useCardMotion';
import { Card99Canvas } from './Card99Canvas';

type Props = {
  code: string;
  title: string;
  position: Position99;
  media: number | null;
  width?: number; // por omisión 280; alto = width·400/280
  still?: boolean;
};

const TILT_DEG = 16; // grados de giro de la carta por rad de inclinación

function Framed({ width = BASE_W, motion, ...rest }: Props & { motion: CardMotion }) {
  const { tiltX, tiltY } = motion;
  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateY: `${tiltX.value * TILT_DEG}deg` },
      { rotateX: `${-tiltY.value * TILT_DEG}deg` },
    ],
  }));
  return (
    <Animated.View style={style}>
      <Card99Canvas width={width} motion={motion} {...rest} />
    </Animated.View>
  );
}

function LiveCard(props: Props) {
  return <Framed {...props} motion={useLiveMotion()} />;
}

function StillCard(props: Props) {
  return <Framed {...props} motion={useStillMotion()} />;
}

export function Card99Card({ still = false, ...props }: Props) {
  const reduceMotion = useReducedMotion();
  return still || reduceMotion ? <StillCard {...props} /> : <LiveCard {...props} />;
}
