// Franjas animadas dentro de la forma de la carta (Sprint 35), con los mismos tiempos del lienzo:
// - `sweep` (brillo que recorre): franja del 45 % del ancho, inclinada, que cruza en el 60 % de la vuelta
//   y descansa el resto, como `rv-sweep`.
// - `flow` (tornasol): degradado del doble del ancho que corre sin parar, como `rv-holo`.
// Todo se recorta con la silueta para que nada se salga por las esquinas ni la punta.

import { useEffect, useId, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import { useReduceMotion } from './CardLoops';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export function useSvgId(prefix: string): string {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

interface Props {
  shape: string; // puntos del polígono en porcentajes
  mode: 'sweep' | 'flow';
  colors: string[]; // sweep: el color del brillo; flow: los colores del tornasol (el último igual al primero)
  seconds: number; // una vuelta completa
  opacity?: number;
}

function useLoop(mode: Props['mode'], seconds: number, reduce: boolean): Animated.Value {
  const x = useRef(new Animated.Value(mode === 'sweep' ? -72 : -100)).current;
  useEffect(() => {
    if (reduce) return undefined;
    const ms = seconds * 1000;
    const set = (v: number) => Animated.timing(x, { toValue: v, duration: 0, useNativeDriver: false });
    const loop = Animated.loop(
      mode === 'sweep'
        ? Animated.sequence([
            set(-72),
            Animated.timing(x, {
              toValue: 90,
              duration: ms * 0.6,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: false,
            }),
            Animated.delay(ms * 0.4),
          ])
        : Animated.sequence([
            set(-200),
            Animated.timing(x, { toValue: 0, duration: ms, easing: Easing.linear, useNativeDriver: false }),
          ]),
    );
    loop.start();
    return () => loop.stop();
  }, [mode, reduce, seconds, x]);
  return x;
}

export function ShapeBand({ shape, mode, colors, seconds, opacity = 1 }: Props) {
  const clip = useSvgId('clip');
  const grad = useSvgId('band');
  const reduce = useReduceMotion();
  const x = useLoop(mode, seconds, reduce);
  if (reduce && mode === 'sweep') return null; // con movimiento reducido, sin brillo que pasa
  const stops =
    mode === 'sweep' ? ['rgba(255,255,255,0)', colors[0] ?? '#FFFFFF', 'rgba(255,255,255,0)'] : colors;
  const width = mode === 'sweep' ? 45 : 200;
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <ClipPath id={clip}>
          <Polygon points={shape} />
        </ClipPath>
        <LinearGradient id={grad} x1="0" y1="0" x2="1" y2="0">
          {stops.map((c, i) => (
            <Stop key={`${c}-${i}`} offset={i / Math.max(stops.length - 1, 1)} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#${clip})`} opacity={opacity}>
        <G transform={mode === 'sweep' ? 'skewX(-18)' : 'skewX(-25)'}>
          <AnimatedRect x={x} y={-20} width={width} height={140} fill={`url(#${grad})`} />
          {mode === 'flow'
            ? [-200, 200].map((shift) => (
                <AnimatedRect
                  key={shift}
                  x={Animated.add(x, shift)}
                  y={-20}
                  width={width}
                  height={140}
                  fill={`url(#${grad})`}
                />
              ))
            : null}
        </G>
      </G>
    </Svg>
  );
}
