// El marco que gira de Galaxia, como en el lienzo (`rv-spin`): un degradado cónico que da una vuelta cada
// 5 segundos y solo se ve en el filo de la carta. El cónico se arma con gajos de color interpolado y se
// recorta con una máscara del trazo del marco. Con movimiento reducido queda quieto.

import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { Defs, G, Mask, Polygon } from 'react-native-svg';

import { useReduceMotion } from './CardLoops';
import { useSvgId } from './ShapeFx';

const AnimatedG = Animated.createAnimatedComponent(G);
const SLICES = 36;
const R = 150; // más grande que la carta, para que el giro nunca deje esquinas sin color

const hex = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number): string =>
  `rgb(${hex(a)
    .map((v, i) => Math.round(v + ((hex(b)[i] ?? v) - v) * t))
    .join(',')})`;

/** El color del cónico en una fracción de la vuelta (0 a 1); el último color es igual al primero. */
export function conicAt(colors: string[], f: number): string {
  const span = colors.length - 1;
  const pos = Math.min(Math.max(f, 0), 1) * span;
  const i = Math.min(Math.floor(pos), span - 1);
  return mix(colors[i] ?? '#FFFFFF', colors[i + 1] ?? '#FFFFFF', pos - i);
}

function slice(i: number): string {
  const a = (i / SLICES) * 2 * Math.PI - Math.PI / 2;
  const b = ((i + 1.15) / SLICES) * 2 * Math.PI - Math.PI / 2; // un poco de traslape para que no se vean costuras
  const p = (t: number) => `${50 + R * Math.cos(t)},${50 + R * Math.sin(t)}`;
  return `50,50 ${p(a)} ${p(b)}`;
}

interface Props {
  shape: string;
  colors: string[];
  width: number; // grosor del trazo en puntos, como el marco fijo
  seconds?: number;
}

export function SpinRim({ shape, colors, width, seconds = 5 }: Props) {
  const mask = useSvgId('spin');
  const reduce = useReduceMotion();
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return undefined;
    const loop = Animated.loop(
      Animated.timing(turn, {
        toValue: 360,
        duration: seconds * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, seconds, turn]);
  return (
    <G>
      <Defs>
        <Mask id={mask} x="0" y="0" width="100" height="100" maskUnits="userSpaceOnUse">
          <Polygon
            points={shape}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={width}
            vectorEffect="non-scaling-stroke"
          />
        </Mask>
      </Defs>
      <G mask={`url(#${mask})`}>
        <AnimatedG rotation={turn} origin="50, 50">
          {Array.from({ length: SLICES }, (_, i) => (
            <Polygon key={i} points={slice(i)} fill={conicAt(colors, (i + 0.5) / SLICES)} />
          ))}
        </AnimatedG>
      </G>
    </G>
  );
}
