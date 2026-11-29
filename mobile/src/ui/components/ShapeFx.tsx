// Efectos dentro de la forma de la carta (Sprint 35): una lámina con degradado y una franja que la
// recorre, ambas recortadas con la misma silueta, para que nada se salga por las esquinas ni la punta.

import { useEffect, useId, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import { useReduceMotion } from './CardLoops';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export function useSvgId(prefix: string): string {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

interface GradientProps {
  shape: string; // puntos del polígono en porcentajes
  colors: readonly string[];
  locations?: readonly number[];
  stroke?: string | null;
  strokeWidth?: number;
}

/** La silueta pintada con un degradado diagonal (y, si se pide, su marco). */
export function ShapeGradient({ shape, colors, locations, stroke, strokeWidth = 0 }: GradientProps) {
  const id = useSvgId('grad');
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {colors.map((c, i) => (
            <Stop
              key={`${c}-${i}`}
              offset={locations?.[i] ?? i / Math.max(colors.length - 1, 1)}
              stopColor={c}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Polygon
        points={shape}
        fill={`url(#${id})`}
        stroke={stroke ?? 'none'}
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
      />
    </Svg>
  );
}

interface BandProps {
  shape: string;
  stops: readonly string[]; // de un borde de la franja al otro
  width: number; // ancho de la franja, en porcentaje de la carta
  duration: number;
  pause?: number; // espera entre pasadas (solo al recorrer)
  bounce?: boolean; // va y vuelve en vez de recorrer de un lado al otro
  opacity?: number;
}

/** Franja inclinada que recorre la carta, recortada con su silueta. Quieta si se pide reducir movimiento. */
export function ShapeBand({
  shape,
  stops,
  width,
  duration,
  pause = 0,
  bounce = false,
  opacity = 1,
}: BandProps) {
  const clip = useSvgId('clip');
  const grad = useSvgId('band');
  const reduce = useReduceMotion();
  const x = useRef(new Animated.Value(bounce ? 50 - width / 2 : -width - 30)).current;
  useEffect(() => {
    if (reduce) return undefined;
    const ease = Easing.inOut(Easing.quad);
    const from = bounce ? -width / 2 : -width - 30;
    const to = bounce ? 100 - width / 2 : 130;
    const run = (value: number) =>
      Animated.timing(x, { toValue: value, duration, easing: ease, useNativeDriver: false });
    const loop = Animated.loop(
      bounce
        ? Animated.sequence([run(to), run(from)])
        : Animated.sequence([
            Animated.timing(x, { toValue: from, duration: 0, useNativeDriver: false }),
            run(to),
            Animated.delay(pause),
          ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, duration, pause, reduce, width, x]);
  if (reduce && !bounce) return null; // el brillo que pasa no aparece con movimiento reducido
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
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
        <G transform="skewX(-18)">
          <AnimatedRect x={x} y={-10} width={width} height={120} fill={`url(#${grad})`} />
        </G>
      </G>
    </Svg>
  );
}
