// Textura de cada nivel (Sprint 35), como en el lienzo: rayas, facetas, cuadrícula, rayos, vidrio y
// marcos interiores. Se dibuja en una caja de 100 × 100 estirada a la carta y recortada con su silueta.

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, LinearGradient, Polygon, Stop } from 'react-native-svg';

import type { Texture } from '../../domain/tierFx';
import { useSvgId } from './ShapeFx';

const ASPECT = 392 / 270; // alto / ancho de la carta: una línea a 45° en la carta
const INNER = '15.5,2.4 84.5,2.4 97.4,9.8 97.4,86.6 50,97.2 2.6,86.6 2.6,9.8';
const RING = '17.5,6 82.5,6 94,12.5 94,85 50,94.5 6,85 6,12.5';
const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Rayas paralelas a 45° (hacia arriba a la derecha o, con `down`, hacia abajo). */
function diagonals(step: number, color: string, width: number, down = false): ReactElement[] {
  const run = 100 * ASPECT;
  return range(-run, 100, step).map((x) => (
    <Line
      key={`${down ? 'd' : 'u'}${x}`}
      x1={x}
      y1={down ? 0 : 100}
      x2={x + run}
      y2={down ? 100 : 0}
      stroke={color}
      strokeWidth={width}
      vectorEffect="non-scaling-stroke"
    />
  ));
}

function rays(cx: number, cy: number, step: number, wide: number, color: string): ReactElement[] {
  return range(0, 359, step).map((deg) => {
    const a = (deg * Math.PI) / 180;
    const b = ((deg + wide) * Math.PI) / 180;
    const p = (t: number) => `${cx + Math.cos(t) * 160},${cy + Math.sin(t) * 160 * ASPECT}`;
    return <Polygon key={`r${deg}`} points={`${cx},${cy} ${p(a)} ${p(b)}`} fill={color} />;
  });
}

function layers(texture: Texture, glass: string): ReactElement[] {
  const line = (key: string, points: string, color: string, width: number) => (
    <Polygon
      key={key}
      points={points}
      fill="none"
      stroke={color}
      strokeWidth={width}
      vectorEffect="non-scaling-stroke"
    />
  );
  switch (texture) {
    case 'stripes':
      return diagonals(3.8, 'rgba(255,255,255,0.22)', 3);
    case 'crosshatch':
      return [
        ...diagonals(7, 'rgba(255,255,255,0.1)', 1.5),
        ...diagonals(7, 'rgba(255,255,255,0.1)', 1.5, true),
      ];
    case 'vstripes':
      return range(3, 100, 8.9).map((x) => (
        <Line
          key={`v${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={100}
          stroke="rgba(255,230,200,0.18)"
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
        />
      ));
    case 'facets':
      return [
        <Line
          key="f1"
          x1={0}
          y1={22}
          x2={100}
          y2={78}
          stroke="rgba(255,255,255,0.42)"
          strokeWidth={4}
          vectorEffect="non-scaling-stroke"
        />,
        <Line
          key="f2"
          x1={0}
          y1={78}
          x2={100}
          y2={22}
          stroke="rgba(255,255,255,0.42)"
          strokeWidth={4}
          vectorEffect="non-scaling-stroke"
        />,
      ];
    case 'rays':
      return rays(50, 55, 40, 8, 'rgba(255,255,255,0.2)');
    case 'prismRays':
      return rays(50, 45, 90, 45, 'rgba(255,255,255,0.35)');
    case 'goldFrame':
      return [line('g1', INNER, 'rgba(26,18,6,0.35)', 3), line('g2', RING, 'rgba(255,243,196,0.5)', 6)];
    case 'ring':
      return [line('r1', RING, 'rgba(255,255,255,0.35)', 1.5)];
    case 'crownFrame':
      return [line('c1', INNER, 'rgba(246,222,146,0.7)', 1.5), line('c2', RING, 'rgba(246,222,146,0.25)', 7)];
    case 'glass':
      return [<Polygon key="gl" points={RING} fill={`url(#${glass})`} />];
  }
}

export function TierTexture({ shape, texture }: { shape: string; texture: Texture }) {
  const clip = useSvgId('tex');
  const glass = useSvgId('glass');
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
        <LinearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0.55} />
          <Stop offset={0.4} stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <G clipPath={`url(#${clip})`}>{layers(texture, glass)}</G>
    </Svg>
  );
}
