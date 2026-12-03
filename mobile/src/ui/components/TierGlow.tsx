// Capas de luz de las cartas (Sprint 35), como en el lienzo: resplandor interior que late, segunda lámina
// de Alejandrita y aurora de Élite. Todas recortadas con la silueta de la carta.

import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, Polygon, RadialGradient, Stop } from 'react-native-svg';

import type { TierFx } from '../../domain/tierFx';
import { useReduceMotion } from './CardLoops';
import { useSvgId } from './ShapeFx';
import { BgGradient } from './TierBg';
import { stopPaint } from './svgStop';

const FILL = StyleSheet.absoluteFill;
const AnimatedG = Animated.createAnimatedComponent(G);
// Las tres manchas de la aurora de Élite: centro, radios y color.
const AURORA: [number, number, number, number, string][] = [
  [18, 36, 80, 30, 'rgba(43,212,107,0.85)'],
  [82, 30, 64, 30, 'rgba(122,224,255,0.6)'],
  [50, 48, 48, 24, 'rgba(199,125,255,0.45)'],
];

export function Glow({ shape, color }: { shape: string; color: string }) {
  const clip = useSvgId('glow');
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={FILL}>
      <Defs>
        <ClipPath id={clip}>
          <Polygon points={shape} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clip})`}>
        {[
          [70, 0.18],
          [40, 0.3],
          [16, 0.6],
        ].map(([width, opacity]) => (
          <Polygon
            key={width}
            points={shape}
            fill="none"
            stroke={color}
            strokeOpacity={opacity}
            strokeWidth={width}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </G>
    </Svg>
  );
}

export function Shift({ shape, stops }: { shape: string; stops: TierFx['shift'] }) {
  const id = useSvgId('alex');
  if (!stops) return null;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={FILL}>
      <Defs>
        <BgGradient id={id} bg={{ kind: 'linear', angle: 160, stops }} />
      </Defs>
      <Polygon points={shape} fill={`url(#${id})`} />
    </Svg>
  );
}

/** Aurora de Élite: tres manchas de luz que van y vienen (`rv-aurora`, 7 s). */
export function Aurora({ shape }: { shape: string }) {
  const clip = useSvgId('aur');
  const grad = useSvgId('aurg');
  const reduce = useReduceMotion();
  const t = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    if (reduce) return undefined;
    const go = (v: number) =>
      Animated.timing(t, {
        toValue: v,
        duration: 3500,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      });
    const loop = Animated.loop(Animated.sequence([go(1), go(0)]));
    loop.start();
    return () => loop.stop();
  }, [reduce, t]);
  const x = t.interpolate({ inputRange: [0, 1], outputRange: [-24, 24] });
  const y = t.interpolate({ inputRange: [0, 1], outputRange: [0, 4] });
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={FILL}>
      <Defs>
        <ClipPath id={clip}>
          <Polygon points={shape} />
        </ClipPath>
        {AURORA.map(([, , , , color], i) => (
          <RadialGradient key={color} id={`${grad}${i}`} cx={0.5} cy={0.5} rx={0.5} ry={0.5}>
            <Stop offset={0} {...stopPaint(color)} />
            <Stop offset={1} stopColor={stopPaint(color).stopColor} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <G clipPath={`url(#${clip})`}>
        <AnimatedG x={x} y={y}>
          {AURORA.map(([cx, cy, rx, ry], i) => (
            <Ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${grad}${i})`} />
          ))}
        </AnimatedG>
      </G>
    </Svg>
  );
}
