// Lienzo único de una Carta 99, fijo (sin animación): todas las capas en un solo <Canvas> de Skia,
// en el viewBox 280×400 escalado al ancho pedido y recortado con la silueta. De atrás hacia
// adelante: fondo de carboncillo → silueta negra → marco dorado → placa oscura → datos.
import { Canvas, Fill, Group, Image, LinearGradient, Path, Rect, Shader, Skia, useImage } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { cardPath } from '../legend/cardPath';
import { hexToVec4 } from '../legend/uniforms';
import { BASE_H, BASE_W } from '../prodigy/palette';
import { Card99Text } from './Card99Text';
import { framePaths } from './frame';
import { CARD99_IMAGES } from './images';
import { DEFAULT_LOOK, lookFor } from './look';
import { CHARCOAL_SKSL } from './shaders/charcoal';
import { GOLD_SHEEN_SKSL } from './shaders/goldSheen';
import type { Position99 } from '../../domain/cards99Models';

type Props = { width: number; code: string; title: string; position: Position99; media: number | null };

const RESOLUTION = [BASE_W, BASE_H];
const FIG = { x: 62, y: 74, width: 156, height: 208 }; // zona de la silueta (3:4)
const SHEEN_U = { time: 0, resolution: RESOLUTION, tilt: [0, 0] }; // el oro del marco, congelado
const INK = '#05060A';
const PLATE = [`${INK}00`, `${INK}E6`];

export function Card99Canvas({ width, code, title, position, media }: Props) {
  const look = lookFor(code) ?? { ...DEFAULT_LOOK, title, position };
  const coal = useMemo(() => Skia.RuntimeEffect.Make(CHARCOAL_SKSL), []);
  const sheen = useMemo(() => Skia.RuntimeEffect.Make(GOLD_SHEEN_SKSL), []);
  const clip = useMemo(() => Skia.Path.MakeFromSVGString(cardPath(BASE_W, BASE_H)), []);
  const frame = useMemo(() => {
    const p = framePaths();
    return {
      outer: Skia.Path.MakeFromSVGString(p.outer),
      inner: Skia.Path.MakeFromSVGString(p.inner),
      ornaments: Skia.Path.MakeFromSVGString(p.ornaments),
    };
  }, []);
  const img = CARD99_IMAGES[code];
  const art = useImage(img ?? null);
  const coalU = useMemo(() => ({ resolution: RESOLUTION, c0: hexToVec4(look.c0) }), [look.c0]);
  const gold = sheen ? <Shader source={sheen} uniforms={SHEEN_U} /> : null;
  const scale = width / BASE_W;
  return (
    <Canvas
      style={{ width, height: scale * BASE_H }}
      accessibilityLabel={`Carta 99 ${title}${media === null ? '' : `, media ${media}`}`}
      testID="card99-canvas"
    >
      <Group transform={[{ scale }]}>
        <Group clip={clip ?? undefined}>
          {coal ? (
            <Fill>
              <Shader source={coal} uniforms={coalU} />
            </Fill>
          ) : (
            <Fill color={INK} />
          )}
          {art ? <Image image={art} {...FIG} fit="contain" /> : null}
          <Rect x={0} y={290} width={BASE_W} height={BASE_H - 290}>
            <LinearGradient start={{ x: 0, y: 290 }} end={{ x: 0, y: BASE_H }} colors={PLATE} />
          </Rect>
          {frame.outer ? <Path path={frame.outer} style="stroke" strokeWidth={12} color={INK} /> : null}
          {[frame.outer, frame.inner].map((p, i) =>
            p ? (
              <Path key={`${i}`} path={p} style="stroke" strokeWidth={i === 0 ? 5 : 2} color={look.c2}>
                {gold}
              </Path>
            ) : null,
          )}
          {frame.ornaments ? (
            <Path path={frame.ornaments} color={look.c2}>
              {gold}
            </Path>
          ) : null}
          <Card99Text title={title} position={position} media={media} accent={look.c2} />
        </Group>
      </Group>
    </Canvas>
  );
}
