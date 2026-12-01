// Lienzo animado de las láminas de leyenda: un sombreador de GPU (Skia RuntimeEffect)
// recortado con la silueta de la carta y animado con el reloj de Reanimated.
// Los uniformes siguen la convención de ./uniforms (time, resolution, c0, c1, c2).
import { Canvas, Fill, Group, Shader, Skia, useClock } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated';

import { cardPath } from './cardPath';
import { colorUniforms, STILL_TIME } from './uniforms';

type Props = {
  sksl: string;
  width: number;
  height: number;
  colors: readonly string[];
  still?: boolean; // fotograma fijo: para listas, sin reloj
};

const FALLBACK_COLOR = '#000000';

export function LegendCanvas({ sksl, width, height, colors, still = false }: Props) {
  // Compilar el sombreador es caro: solo se repite si cambia el código.
  const effect = useMemo(() => Skia.RuntimeEffect.Make(sksl), [sksl]);
  const clip = useMemo(() => Skia.Path.MakeFromSVGString(cardPath(width, height)), [width, height]);
  const reduceMotion = useReducedMotion();
  const clock = useClock();
  const colorKey = colors.join('|');
  // Se memoriza por contenido: un arreglo nuevo con los mismos colores no rehace nada.
  const palette = useMemo(() => colorUniforms(colorKey.split('|')), [colorKey]);

  const uniforms = useDerivedValue(() => ({
    time: reduceMotion || still ? STILL_TIME : clock.value / 1000,
    resolution: [width, height],
    ...palette,
  }));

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
        <Fill>
          <Shader source={effect} uniforms={uniforms} />
        </Fill>
      </Group>
    </Canvas>
  );
}
