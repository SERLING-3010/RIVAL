// Lámina del nivel (Sprint 23): degradado, marco y efectos. La usan el frente y el reverso de la carta,
// para que las dos caras tengan el mismo diseño (bronce con bronce, Élite con Élite…).
// Sprint 35: con la forma de carta de RIVAL (esquinas cortadas y punta abajo), como en el lienzo.

import type { ReactNode } from 'react';
import { useId } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';

import type { CardTier } from '../../domain/cardTiers';
import { TIERS } from '../../domain/cardTiers';
import { TierEffects } from './TierEffects';

/** La forma de carta de RIVAL, en porcentajes (14 % de corte arriba, punta abajo). */
export const CARD_SHAPE = '14,0 86,0 100,8 100,88 50,100 0,88 0,8';
const INNER = '15.5,2.2 84.5,2.2 97.6,9.6 97.6,86.8 50,97.4 2.4,86.8 2.4,9.6';
const LOCATIONS = [0, 0.28, 0.48, 0.72, 1];

/** Sobre tinta oscura, sombras oscuras; sobre tinta clara, sombras claras. */
export function shade(ink: string, alpha: number): string {
  const n = parseInt(ink.slice(1), 16);
  const light = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 128;
  return light ? `rgba(255,255,255,${alpha})` : `rgba(26,18,6,${alpha})`;
}

interface Props {
  tier: CardTier;
  radius?: number; // ya no se usa: la forma es la de RIVAL (se deja para no romper a quien la pasa)
  frameWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function TierFoil({ tier, frameWidth = 3, style, children }: Props) {
  const look = TIERS[tier];
  const id = `foil${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[styles.face, style]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            {look.foil.map((color, i) => (
              <Stop key={`${color}-${i}`} offset={LOCATIONS[i] ?? i / 4} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        <Polygon
          points={CARD_SHAPE}
          fill={`url(#${id})`}
          stroke={look.frame ?? 'none'}
          strokeWidth={frameWidth * 2}
          vectorEffect="non-scaling-stroke"
        />
        <Polygon
          points={INNER}
          fill="none"
          stroke={shade(look.ink, 0.3)}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </Svg>
      <View style={styles.effects} pointerEvents="none">
        <TierEffects look={look} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, backfaceVisibility: 'hidden' },
  // Los efectos se quedan dentro de la lámina: no tocan las esquinas cortadas ni la punta.
  effects: { position: 'absolute', top: '8%', bottom: '12%', left: 0, right: 0, overflow: 'hidden' },
});
