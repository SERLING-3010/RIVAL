// Fondo de la lámina de cada nivel (Sprint 35), como en el lienzo: degradado lineal o radial, manchas de
// color encima (Galaxia) y el marco del nivel (dorado, blanco, neón o el que gira de Galaxia).

import { StyleSheet } from 'react-native';
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Polygon,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import type { TierBg, TierFx } from '../../domain/tierFx';
import { FRAME_COLOR } from '../../domain/tierFx';
import { useSvgId } from './ShapeFx';
import { SpinRim } from './SpinRim';
import { stopPaint } from './svgStop';

const FRAME_SCALE: Record<TierFx['frame'], number> = { plain: 0, gold: 2.5, white: 2, spin: 2.5, neon: 1.5 };
const GOLD_FRAME = ['#FFF3C4', '#B8892E', '#FBE7A1', '#8C6418', '#F1D27A'];
const SPIN_FRAME = ['#FFF3C4', '#2BD46B', '#C99A35', '#7AE0FF', '#FFF3C4'];

/** Un ángulo de CSS (0 = hacia arriba) a los extremos del degradado en SVG (fracciones de la carta). */
export function cssAngle(angle: number) {
  const r = (angle * Math.PI) / 180;
  const dx = Math.sin(r) / 2;
  const dy = Math.cos(r) / 2;
  return { x1: 0.5 - dx, y1: 0.5 + dy, x2: 0.5 + dx, y2: 0.5 - dy };
}

/** La definición de un degradado del lienzo, para usar con `fill="url(#id)"`. */
export function BgGradient({ id, bg }: { id: string; bg: TierBg }) {
  const stops = bg.stops.map(([color, offset], i) => (
    <Stop key={`${color}-${i}`} offset={offset} {...stopPaint(color)} />
  ));
  if (bg.kind === 'radial') {
    const [cx, cy] = bg.center ?? [0.5, 0.5];
    const [rx, ry] = bg.radius ?? [0.7, 0.7];
    return (
      <RadialGradient id={id} cx={cx} cy={cy} fx={cx} fy={cy} rx={rx} ry={ry}>
        {stops}
      </RadialGradient>
    );
  }
  return (
    <LinearGradient id={id} {...cssAngle(bg.angle ?? 180)}>
      {stops}
    </LinearGradient>
  );
}

interface Props {
  shape: string;
  bg: TierBg;
  frame: TierFx['frame'];
  frameWidth: number; // grosor base (3 en la carta grande, 1.5 en la pequeña)
  frameColors?: string[]; // para que Galaxia alterne su marco
}

export function TierBgLayer({ shape, bg, frame, frameWidth, frameColors }: Props) {
  const fill = useSvgId('bg');
  const clip = useSvgId('clip');
  const rim = useSvgId('rim');
  const colors = frameColors ?? (frame === 'gold' ? GOLD_FRAME : frame === 'spin' ? SPIN_FRAME : null);
  const width = frameWidth * FRAME_SCALE[frame] * 2; // la mitad del trazo queda fuera de la silueta
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <BgGradient id={fill} bg={bg} />
        <ClipPath id={clip}>
          <Polygon points={shape} />
        </ClipPath>
        {bg.blobs?.map((b, i) => (
          <RadialGradient key={`blob-${i}`} id={`${fill}b${i}`} cx={0.5} cy={0.5} rx={0.5} ry={0.5}>
            <Stop offset={0} {...stopPaint(b.color)} />
            <Stop offset={1} stopColor={stopPaint(b.color).stopColor} stopOpacity={0} />
          </RadialGradient>
        ))}
        {colors ? (
          <LinearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            {colors.map((c, i) => (
              <Stop key={`${c}-${i}`} offset={i / (colors.length - 1)} {...stopPaint(c)} />
            ))}
          </LinearGradient>
        ) : null}
      </Defs>
      <Polygon points={shape} fill={`url(#${fill})`} />
      <G clipPath={`url(#${clip})`}>
        {bg.blobs?.map((b, i) => (
          <Ellipse
            key={`e-${i}`}
            cx={b.center[0] * 100}
            cy={b.center[1] * 100}
            rx={b.radius[0] * 100}
            ry={b.radius[1] * 100}
            fill={`url(#${fill}b${i})`}
          />
        ))}
        {frame === 'spin' && !frameColors ? (
          <SpinRim shape={shape} colors={SPIN_FRAME} width={width} />
        ) : width > 0 ? (
          <Polygon
            points={shape}
            fill="none"
            stroke={colors ? `url(#${rim})` : (FRAME_COLOR[frame] ?? 'none')}
            strokeWidth={width}
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </G>
    </Svg>
  );
}
