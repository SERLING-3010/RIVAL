// Lámina del nivel (Sprint 23): degradado, marco y efectos. La usan el frente y el reverso de la carta,
// para que las dos caras tengan el mismo diseño (bronce con bronce, Élite con Élite…).
// Sprint 35: con la forma de carta de RIVAL (esquinas cortadas y punta abajo), como en el lienzo. La
// lámina y sus efectos ocupan toda la carta; el relleno (`style`) se aplica solo al contenido, así el
// reverso tiene el mismo tamaño que el frente.

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import type { CardTier } from '../../domain/cardTiers';
import { TIERS } from '../../domain/cardTiers';
import { ShapeGradient } from './ShapeFx';
import { TierEffects } from './TierEffects';

/** La forma de carta de RIVAL, en porcentajes (14 % de corte arriba, punta abajo). */
export const CARD_SHAPE = '14,0 86,0 100,8 100,88 50,100 0,88 0,8';
const INNER = '15.5,2.2 84.5,2.2 97.6,9.6 97.6,86.8 50,97.4 2.4,86.8 2.4,9.6';
const BOX = '0,0 100,0 100,100 0,100';
const LOCATIONS = [0, 0.28, 0.48, 0.72, 1];

/** Sobre tinta oscura, sombras oscuras; sobre tinta clara, sombras claras. */
export function shade(ink: string, alpha: number): string {
  const n = parseInt(ink.slice(1), 16);
  const light = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 128;
  return light ? `rgba(255,255,255,${alpha})` : `rgba(26,18,6,${alpha})`;
}

interface Props {
  tier: CardTier;
  radius?: number; // solo para `box`
  frameWidth?: number;
  shape?: 'card' | 'box'; // `box`: el cuadro de la media del equipo y sus diseños
  style?: StyleProp<ViewStyle>; // del contenido (relleno, alineación…)
  children?: ReactNode;
}

export function TierFoil({ tier, radius = 0, frameWidth = 3, shape = 'card', style, children }: Props) {
  const look = TIERS[tier];
  const points = shape === 'card' ? CARD_SHAPE : BOX;
  return (
    <View style={[styles.face, shape === 'box' ? { borderRadius: radius, overflow: 'hidden' } : null]}>
      <ShapeGradient
        shape={points}
        colors={look.foil}
        locations={LOCATIONS}
        stroke={look.frame}
        strokeWidth={frameWidth * 2}
      />
      {shape === 'card' ? (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Polygon
            points={INNER}
            fill="none"
            stroke={shade(look.ink, 0.3)}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </Svg>
      ) : null}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <TierEffects look={look} shape={points} />
      </View>
      <View style={[StyleSheet.absoluteFill, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, backfaceVisibility: 'hidden' },
});
