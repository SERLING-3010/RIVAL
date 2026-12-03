// Lienzo único de una carta Prodigio (2,5D): todas las capas en un solo <Canvas> de Skia,
// dibujadas en coordenadas base 280×400, escaladas al ancho pedido y recortadas con la silueta.
// De atrás hacia adelante: fondo del poder (paralaje leve, dentro del sombreador) → partículas
// del poder (screen, más paralaje) → marco metálico holográfico → datos (el mayor paralaje) → barrido de brillo.
// Todo se mueve con valores compartidos: React no se vuelve a pintar por fotograma.
import { Canvas, Fill, Group, Path, Shader, Skia } from '@shopify/react-native-skia';
import type { SkRuntimeEffect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { cardPath } from '../legend/cardPath';
import { colorUniforms } from '../legend/uniforms';
import type { Resolved } from './cardData';
import { DataLayer } from './DataLayer';
import { GlintLayer } from './GlintLayer';
import { BASE_H, BASE_W } from './palette';
import type { PowerDef } from './powers';
import { PRODIGY_SHADERS } from './shaders';
import type { CardMotion } from './useCardMotion';

type Props = { width: number; card: Resolved; motion: CardMotion; ignite: SharedValue<number> };

type Effects = { background: SkRuntimeEffect | null; particles: SkRuntimeEffect | null; sheen: SkRuntimeEffect | null };

const RESOLUTION = [BASE_W, BASE_H];
const FRAME = 20; // trazo centrado en la silueta: el recorte deja visibles los 10 px interiores

// Se compilan al cambiar de poder; el marco es el mismo para todos.
function useEffects(power: PowerDef): Effects {
  const sheen = useMemo(() => Skia.RuntimeEffect.Make(PRODIGY_SHADERS.sheen), []);
  const background = useMemo(() => Skia.RuntimeEffect.Make(power.background), [power]);
  const particles = useMemo(() => Skia.RuntimeEffect.Make(power.particles), [power]);
  return { background, particles, sheen };
}

export function ProdigyCanvas({ width, card, motion, ignite }: Props) {
  const { power, look, text, label } = card;
  const fx = useEffects(power);
  const clip = useMemo(() => Skia.Path.MakeFromSVGString(cardPath(BASE_W, BASE_H)), []);
  const palette = useMemo(() => colorUniforms(look.colors), [look]);
  const { time, tiltX, tiltY, glint } = motion;
  const full = useDerivedValue(
    () => ({
      time: time.value,
      resolution: RESOLUTION,
      tilt: [tiltX.value, tiltY.value],
      ignite: ignite.value,
      ...palette,
    }),
  );
  const accents = useDerivedValue(
    () => ({
      time: time.value,
      resolution: RESOLUTION,
      tilt: [tiltX.value, tiltY.value],
      ignite: ignite.value,
      c1: palette.c1,
      c2: palette.c2,
    }),
  );
  const scale = width / BASE_W;
  return (
    <Canvas
      style={{ width, height: scale * BASE_H }}
      accessibilityLabel={label}
      testID="prodigy-canvas"
    >
      <Group transform={[{ scale }]}>
        <Group clip={clip ?? undefined}>
          {fx.background ? (
            <Fill>
              <Shader source={fx.background} uniforms={full} />
            </Fill>
          ) : (
            <Fill color={look.colors[0]} />
          )}
          {fx.particles ? (
            <Fill blendMode="screen">
              <Shader source={fx.particles} uniforms={accents} />
            </Fill>
          ) : null}
          {clip ? (
            <>
              <Path path={clip} style="stroke" strokeWidth={FRAME + 3} color={look.halo} />
              <Path path={clip} style="stroke" strokeWidth={FRAME} color={look.colors[1]}>
                {fx.sheen ? <Shader source={fx.sheen} uniforms={accents} /> : null}
              </Path>
            </>
          ) : null}
          <DataLayer power={power} look={look} text={text} tiltX={tiltX} tiltY={tiltY} />
          <GlintLayer glint={glint} />
        </Group>
      </Group>
    </Canvas>
  );
}
