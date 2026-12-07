// Lienzo de las láminas de leyenda: un sombreador de GPU (Skia RuntimeEffect) recortado con la silueta
// de la carta. Solo el lienzo animado se suscribe al reloj de Skia; el quieto (`still` o «reducir
// movimiento») usa un tiempo fijo y no registra nada por fotograma.
// Los uniformes siguen la convención de ./uniforms (time, resolution, c0, c1, c2).
import { Canvas, Fill, Group, Shader, Skia, useClock } from '@shopify/react-native-skia';
import type { SkRuntimeEffect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { cardPath } from './cardPath';
import { colorUniforms, STILL_TIME } from './uniforms';
import type { ColorUniforms } from './uniforms';

type Props = {
  sksl: string;
  width: number;
  height: number;
  colors: readonly string[];
  still?: boolean; // fotograma fijo: para listas, sin reloj
  shape?: (width: number, height: number) => string; // otra silueta (cartas de nivel); por omisión la de leyenda
};

type Uniforms = ColorUniforms & { time: number; resolution: number[] };
type Setup = { effect: SkRuntimeEffect | null; palette: ColorUniforms };

const FALLBACK_COLOR = '#000000';

function useSetup({ sksl, colors }: Props): Setup {
  // Compilar el sombreador es caro: solo se repite si cambia el código.
  const effect = useMemo(() => Skia.RuntimeEffect.Make(sksl), [sksl]);
  const colorKey = colors.join('|');
  // Se memoriza por contenido: un arreglo nuevo con los mismos colores no rehace nada.
  const palette = useMemo(() => colorUniforms(colorKey.split('|')), [colorKey]);
  return { effect, palette };
}

function Painted({ width, height, colors, effect, uniforms, shape = cardPath }: Props & {
  effect: SkRuntimeEffect | null;
  uniforms: SharedValue<Uniforms>;
}) {
  const clip = useMemo(() => Skia.Path.MakeFromSVGString(shape(width, height)), [shape, width, height]);
  const size = { width, height };
  if (effect === null) {
    // Sombreador inválido: relleno liso con el primer color, sin romper la pantalla.
    return (
      <Canvas style={size} testID="legend-canvas-fallback" accessibilityLabel="Lámina animada">
        <Group clip={clip ?? undefined}>
          <Fill color={colors[0] ?? FALLBACK_COLOR} />
        </Group>
      </Canvas>
    );
  }
  return (
    <Canvas style={size} accessibilityLabel="Lámina animada">
      <Group clip={clip ?? undefined}>
        {/* Fondo oscuro dentro de la silueta: Fantasma es casi transparente y no debe desaparecer. */}
        <Fill color={colors[0] ?? FALLBACK_COLOR} />
        <Fill>
          <Shader source={effect} uniforms={uniforms} />
        </Fill>
      </Group>
    </Canvas>
  );
}

function StillLegendCanvas(props: Props) {
  const { effect, palette } = useSetup(props);
  const { width, height } = props;
  const uniforms = useDerivedValue(() => ({ time: STILL_TIME, resolution: [width, height], ...palette }));
  return <Painted {...props} effect={effect} uniforms={uniforms} />;
}

function AnimatedLegendCanvas(props: Props) {
  const { effect, palette } = useSetup(props);
  const { width, height } = props;
  const clock = useClock();
  const uniforms = useDerivedValue(() => ({
    time: clock.value / 1000,
    resolution: [width, height],
    ...palette,
  }));
  return <Painted {...props} effect={effect} uniforms={uniforms} />;
}

export function LegendCanvas(props: Props) {
  const reduceMotion = useReducedMotion();
  return reduceMotion || props.still ? <StillLegendCanvas {...props} /> : <AnimatedLegendCanvas {...props} />;
}
