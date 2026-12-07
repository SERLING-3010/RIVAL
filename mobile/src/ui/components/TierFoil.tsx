// Lámina del nivel (Sprint 23): fondo, marco y efectos. La usan el frente y el reverso de la carta,
// para que las dos caras tengan el mismo diseño (bronce con bronce, Élite con Élite…).
// Sprint 35: con la forma de carta de RIVAL y con el fondo y los efectos exactos del lienzo (`tierFx`).
// La lámina ocupa toda la carta; el relleno (`style`) se aplica solo al contenido, así el reverso tiene
// el mismo tamaño que el frente.

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import type { CardTier } from '../../domain/cardTiers';
import { TIER_FX } from '../../domain/tierFx';
import { TierCanvas } from '../tier/TierCanvas';
import { TIER_SHADERS } from '../tier/tierShaders';
import { TierBgLayer } from './TierBg';
import { TierEffects } from './TierEffects';

/** La forma de carta de RIVAL, en porcentajes (14 % de corte arriba, punta abajo). */
export const CARD_SHAPE = '14,0 86,0 100,8 100,88 50,100 0,88 0,8';
const BOX = '0,0 100,0 100,100 0,100';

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
  gpu?: 'live' | 'still' | 'svg'; // fondo en la GPU si el nivel tiene sombreador (quieto salvo la carta grande); `svg`: la lámina SVG
}

export function TierFoil({ tier, radius = 0, frameWidth = 3, shape = 'card', style, children, gpu = 'still' }: Props) {
  const fx = TIER_FX[tier];
  const shader = shape === 'card' && gpu !== 'svg' ? TIER_SHADERS[tier] : undefined;
  const points = shape === 'card' ? CARD_SHAPE : BOX;
  return (
    <View style={[styles.face, shape === 'box' ? { borderRadius: radius, overflow: 'hidden' } : null]}>
      {shader ? (
        <TierCanvas shader={shader} still={gpu === 'still'} />
      ) : (
        <>
          <TierBgLayer shape={points} bg={fx.bg} frame={fx.frame} frameWidth={frameWidth} />
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <TierEffects fx={fx} shape={points} />
          </View>
        </>
      )}
      <View style={[StyleSheet.absoluteFill, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, backfaceVisibility: 'hidden' },
});
