// Lienzo quieto de una Carta 99 (Skia): fondo, textura, brillo, silueta, placa, marco e insignia,
// en el orden del SVG aprobado. Los textos no van aquí: los pone encima la vista de React Native.
// Sin reloj: es un fotograma fijo y no registra nada por fotograma.
import {
  Canvas, Circle, DashPathEffect, Fill, Group, LinearGradient, Path, RadialGradient, Rect, Shader, Skia, vec,
} from '@shopify/react-native-skia';
import type { SkRuntimeEffect, Transforms3d } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { cardPath } from '../legend/cardPath';
import { hexToVec4 } from '../legend/uniforms';
import { artPaths } from './artPaths';
import type { ArtPath } from './artPaths';
import type { Card99Art, Matrix } from './artTypes';
import { TEXTURE_SKSL, textureUniforms } from './textureShader';

type Props = { art: Card99Art; width: number; height: number };

const VIEW_W = 280;
const VIEW_H = 400;
const INK = '#05060A';
const TEXTURE_OPACITY = 0.55;
const GLOW_OPACITY = 0.32;
const PLATE_OPACITY = 0.78;
// Degradado dorado del marco y de la insignia (igual en las 20 cartas).
const GOLD = ['#FFF1B8', '#D4A73A', '#8A6418', '#F7D774'];
const GOLD_STOPS = [0, 0.45, 0.7, 1];
const FRAME_D = cardPath(VIEW_W, VIEW_H);
// Brillo del SVG: radialGradient cx .5 cy .45 r .55 en objectBoundingBox del rect 280 × 400,
// o sea una elipse (rx 154, ry 220), no un círculo.
export const GLOW = { cx: VIEW_W * 0.5, cy: VIEW_H * 0.45, rx: VIEW_W * 0.55, ry: VIEW_H * 0.55 };

// «#RRGGBB» con alfa → «rgba(...)», para los stops del brillo.
const rgba = (hex: string, alpha: number): string => {
  const [r, g, b] = hexToVec4(hex);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha})`;
};

// Matriz SVG a b c d e f → transform de Skia (Matrix4 por filas).
const toTransform = (m: Matrix): Transforms3d => {
  const [a, b, c, d, e, f] = m;
  return [{ matrix: [a, c, 0, e, b, d, 0, f, 0, 0, 1, 0, 0, 0, 0, 1] }];
};

function Layer({ entry }: { entry: ArtPath }) {
  const { path, layer } = entry;
  const fillType = layer.evenOdd ? 'evenOdd' : 'winding';
  return (
    <Group opacity={layer.opacity} transform={layer.matrix ? toTransform(layer.matrix) : undefined}>
      {layer.fill ? <Path path={path} color={layer.fill} fillType={fillType} /> : null}
      {layer.stroke && layer.strokeWidth > 0 ? (
        <Path
          path={path}
          color={layer.stroke}
          style="stroke"
          strokeWidth={layer.strokeWidth}
          strokeCap={layer.cap}
          fillType={fillType}
        >
          {layer.dash ? <DashPathEffect intervals={layer.dash} /> : null}
        </Path>
      ) : null}
    </Group>
  );
}

function Frame({ frame }: { frame: ReturnType<typeof Skia.Path.MakeFromSVGString> }) {
  return (
    <>
      {frame ? (
        <>
          <Path path={frame} color={INK} style="stroke" strokeWidth={9} />
          <Path path={frame} style="stroke" strokeWidth={4}>
            <LinearGradient start={vec(10, 10)} end={vec(270, 392)} colors={GOLD} positions={GOLD_STOPS} />
          </Path>
        </>
      ) : null}
      {/* Insignia sin el «99»: el número lo dibuja la vista de encima. */}
      <Circle cx={234} cy={50} r={20} color={INK} />
      <Circle cx={234} cy={50} r={20} style="stroke" strokeWidth={3}>
        <LinearGradient start={vec(214, 30)} end={vec(254, 70)} colors={GOLD} positions={GOLD_STOPS} />
      </Circle>
    </>
  );
}

type DrawingProps = Props & { effect: SkRuntimeEffect | null };

/** El dibujo sin el Canvas: sirve también para pintarlo fuera de pantalla (drawAsImage). */
export function Card99Drawing({ art, width, height, effect }: DrawingProps) {
  const clip = useMemo(() => Skia.Path.MakeFromSVGString(cardPath(width, height)), [width, height]);
  const frame = useMemo(() => Skia.Path.MakeFromSVGString(FRAME_D), []);
  const uniforms = useMemo(() => textureUniforms(art, width, height), [art, width, height]);
  const entries = artPaths(art);
  const scale: Transforms3d = [{ scaleX: width / VIEW_W }, { scaleY: height / VIEW_H }];
  return (
    <>
      <Group clip={clip ?? undefined}>
        <Group transform={scale}>
          <Rect x={0} y={0} width={VIEW_W} height={VIEW_H}>
            <LinearGradient start={vec(0, 0)} end={vec(0, VIEW_H)} colors={[art.top, art.bottom]} />
          </Rect>
        </Group>
        {/* La textura va en píxeles del lienzo; el sombreador la pasa al viewBox con `resolution`. */}
        {effect ? (
          <Fill opacity={TEXTURE_OPACITY}>
            <Shader source={effect} uniforms={uniforms} />
          </Fill>
        ) : null}
        <Group transform={scale}>
          <Rect x={0} y={0} width={VIEW_W} height={VIEW_H}>
            <RadialGradient
              c={vec(GLOW.cx, GLOW.cy)}
              r={GLOW.ry}
              origin={vec(GLOW.cx, GLOW.cy)}
              transform={[{ scaleX: GLOW.rx / GLOW.ry }]}
              colors={[rgba(art.glow, GLOW_OPACITY), rgba(art.glow, 0)]}
            />
          </Rect>
          {entries.map((entry, i) => (
            <Layer key={i} entry={entry} />
          ))}
          <Rect x={0} y={300} width={VIEW_W} height={100} color={INK} opacity={PLATE_OPACITY} />
        </Group>
      </Group>
      <Group transform={scale}>
        <Frame frame={frame} />
      </Group>
    </>
  );
}

export function Card99Canvas({ art, width, height }: Props) {
  // Compilar el sombreador es caro: una vez por lienzo montado. Si falla, se pinta sin textura.
  const effect = useMemo(() => Skia.RuntimeEffect.Make(TEXTURE_SKSL), []);
  return (
    <Canvas
      style={{ width, height }}
      testID={effect ? 'card99-canvas' : 'card99-canvas-notexture'}
      accessibilityLabel={`Carta 99 ${art.title}`}
    >
      <Card99Drawing art={art} width={width} height={height} effect={effect} />
    </Canvas>
  );
}
