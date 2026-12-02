// Fondo animado de una carta de nivel: mide su caja y dibuja el sombreador recortado con la forma de
// carta de RIVAL (14 % de corte arriba, punta abajo). Sin movimiento del teléfono: solo el reloj.
import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { LegendCanvas } from '../legend/LegendCanvas';
import type { TierShader } from './tierShaders';

// Los puntos de CARD_SHAPE (en %) llevados a píxeles.
export const tierPath = (w: number, h: number): string =>
  `M${0.14 * w} 0 H${0.86 * w} L${w} ${0.08 * h} V${0.88 * h} L${0.5 * w} ${h} L0 ${0.88 * h} V${0.08 * h} Z`;

type Props = { shader: TierShader; still?: boolean };

export function TierCanvas({ shader, still }: Props) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width: Math.round(width), height: Math.round(height) });
  };
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      {size && size.width > 0 ? (
        <LegendCanvas sksl={shader.sksl} colors={shader.colors} width={size.width} height={size.height} still={still} shape={tierPath} />
      ) : null}
    </View>
  );
}
