// Barrido de brillo: una franja blanca diagonal que cruza toda la carta mientras glint va de 0 a 1.
// Fuera de ese tramo la franja queda fuera de la carta y no se ve. Coordenadas base 280×400.
import { LinearGradient, Rect } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { BASE_H, BASE_W } from './palette';

const DIR = { x: 0.8, y: 0.6 }; // dirección del barrido (unitaria)
const HALF = 45; // media anchura de la franja
const FROM = -160; // el centro va de (FROM, FROM) a (FROM + TRAVEL, FROM + TRAVEL)
const TRAVEL = 640;
const COLORS = ['#FFFFFF00', '#FFFFFF8C', '#FFFFFF00'];

export function GlintLayer({ glint }: { glint: Readonly<SharedValue<number>> }) {
  const start = useDerivedValue(() => {
    const c = FROM + glint.value * TRAVEL;
    return { x: c - DIR.x * HALF, y: c - DIR.y * HALF };
  });
  const end = useDerivedValue(() => {
    const c = FROM + glint.value * TRAVEL;
    return { x: c + DIR.x * HALF, y: c + DIR.y * HALF };
  });
  return (
    <Rect x={0} y={0} width={BASE_W} height={BASE_H} blendMode="plus">
      <LinearGradient start={start} end={end} colors={COLORS} />
    </Rect>
  );
}
