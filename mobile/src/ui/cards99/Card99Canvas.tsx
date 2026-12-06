// Lienzo único de una Carta 99: todas las capas en un solo <Canvas> de Skia, en el viewBox 280×400
// escalado al ancho pedido y recortado con la silueta. De atrás hacia adelante: aura → figura con
// paralaje (resplandor c2 desenfocado → silueta negra → brillo holográfico en plus) → marco dorado
// → placa oscura → datos → barrido.
import { BlendColor, Blur, Canvas, Fill, Group, Image, ImageShader, LinearGradient, Path, Rect, Shader, Skia, useImage } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';

import { cardPath } from '../legend/cardPath';
import { hexToVec4 } from '../legend/uniforms';
import { GlintLayer } from '../prodigy/GlintLayer';
import { BASE_H, BASE_W } from '../prodigy/palette';
import type { CardMotion } from '../prodigy/useCardMotion';
import { Card99Text } from './Card99Text';
import { framePaths } from './frame';
import { CARD99_IMAGES } from './images';
import { DEFAULT_LOOK, lookFor } from './look';
import { AURA_SKSL, MOTIF_INDEX } from './shaders/aura';
import { GOLD_SHEEN_SKSL } from './shaders/goldSheen';
import { HOLO_SKSL } from './shaders/holo';
import type { Position99 } from '../../domain/cards99Models';

type Props = { width: number; code: string; title: string; position: Position99; media: number | null; motion: CardMotion };

const RESOLUTION = [BASE_W, BASE_H];
const FIG = { x: 54, y: 56, width: 172, height: 229 }; // zona de la silueta (3:4)
const PARALLAX = 8; // px base por rad de inclinación
const TIME_PERIOD = 1200; // s: el tiempo da la vuelta para no perder precisión en los sombreadores
const INK = '#05060A';
const PLATE = [`${INK}00`, `${INK}E6`];

export function Card99Canvas({ width, code, title, position, media, motion }: Props) {
  const look = lookFor(code) ?? { ...DEFAULT_LOOK, title, position };
  const { time, tiltX, tiltY, glint } = motion;
  const aura = useMemo(() => Skia.RuntimeEffect.Make(AURA_SKSL), []);
  const holo = useMemo(() => Skia.RuntimeEffect.Make(HOLO_SKSL), []);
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
  const [c0, c1, c2] = [hexToVec4(look.c0), hexToVec4(look.c1), hexToVec4(look.c2)];
  const motif = MOTIF_INDEX[look.motif];
  const base = () => {
    'worklet';
    return { time: time.value % TIME_PERIOD, resolution: RESOLUTION, tilt: [tiltX.value, tiltY.value] };
  };
  const auraU = useDerivedValue(() => ({ ...base(), c0, c1, c2, motif }));
  const holoU = useDerivedValue(() => ({ ...base(), c2 }));
  const sheenU = useDerivedValue(base);
  const shift = useDerivedValue(() => [
    { translateX: tiltX.value * PARALLAX },
    { translateY: tiltY.value * PARALLAX },
  ]);
  const scale = width / BASE_W;
  return (
    <Canvas
      style={{ width, height: scale * BASE_H }}
      accessibilityLabel={`Carta 99 ${title}${media === null ? '' : `, media ${media}`}`}
      testID="card99-canvas"
    >
      <Group transform={[{ scale }]}>
        <Group clip={clip ?? undefined}>
          {aura ? (
            <Fill>
              <Shader source={aura} uniforms={auraU} />
            </Fill>
          ) : (
            <Fill color={look.c1} />
          )}
          {art ? (
            <Group transform={shift}>
              <Image image={art} {...FIG} fit="contain" opacity={0.85}>
                <BlendColor color={look.c2} mode="srcIn" />
                <Blur blur={5} />
              </Image>
              <Image image={art} {...FIG} fit="contain" />
              {holo ? (
                <Rect {...FIG} blendMode="plus">
                  <Shader source={holo} uniforms={holoU}>
                    <ImageShader image={art} {...FIG} fit="contain" />
                  </Shader>
                </Rect>
              ) : null}
            </Group>
          ) : null}
          {frame.outer ? <Path path={frame.outer} style="stroke" strokeWidth={12} color={INK} /> : null}
          {[frame.outer, frame.inner].map((p, i) =>
            p ? (
              <Path key={`${i}`} path={p} style="stroke" strokeWidth={i === 0 ? 5 : 2} color={look.c2}>
                {sheen ? <Shader source={sheen} uniforms={sheenU} /> : null}
              </Path>
            ) : null,
          )}
          {frame.ornaments ? (
            <Path path={frame.ornaments} color={look.c2}>
              {sheen ? <Shader source={sheen} uniforms={sheenU} /> : null}
            </Path>
          ) : null}
          <Rect x={0} y={290} width={BASE_W} height={BASE_H - 290}>
            <LinearGradient start={{ x: 0, y: 290 }} end={{ x: 0, y: BASE_H }} colors={PLATE} />
          </Rect>
          <Card99Text title={title} position={position} media={media} accent={look.c2} />
          <GlintLayer glint={glint} />
        </Group>
      </Group>
    </Canvas>
  );
}
