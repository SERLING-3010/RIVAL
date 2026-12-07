// La lámina del reverso según la carta que se muestra (Sprint 36): si el frente es una carta de evento o de
// hazaña, el reverso lleva su mismo fondo y su tinta, como una carta de verdad. Si no, la lámina del nivel.
// Una Carta 99 lleva su carboncillo y su marco dorado (Sprint 48), con letra dorada clara.

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import type { CardTier } from '../../domain/cardTiers';
import { TIERS } from '../../domain/cardTiers';
import type { Showcase } from '../../domain/eventModels';
import { eventLook } from '../../domain/eventModels';
import { featLook } from '../../domain/featLooks';
import { LEGEND_LOOK } from '../../domain/legendModels';
import type { LegendCode } from '../../domain/legendModels';
import type { TierBg, TierFx } from '../../domain/tierFx';
import { Card99Backdrop } from '../cards99/Card99Backdrop';
import { lookFor } from '../cards99/look';
import { CARD_SHAPE, TierFoil } from './TierFoil';
import { TierBgLayer } from './TierBg';

interface Skin {
  bg: TierBg;
  ink: string;
  frame: TierFx['frame'];
  rim: string[] | null; // colores del marco (neón de la familia Luz)
}

const even = (angle: number, colors: string[]): TierBg => ({
  kind: 'linear',
  angle,
  stops: colors.map((c, i): [string, number] => [c, i / Math.max(colors.length - 1, 1)]),
});

/** El fondo y la tinta del reverso para una carta de evento o de hazaña; null = la lámina del nivel. */
export function showcaseSkin(showcase: Showcase | null | undefined): Skin | null {
  if (showcase?.kind === 'EVENT' && showcase.event) {
    const look = eventLook(showcase.event.code);
    return { bg: look.bg, ink: look.ink, frame: look.frame ? 'gold' : 'plain', rim: null };
  }
  if (showcase?.kind === 'FEAT') {
    const look = featLook(showcase.ref);
    if (look.family === 'LUZ') {
      const neon = look.colors[0] ?? '#2BD46B';
      return { bg: even(180, ['#10151C', '#030406']), ink: '#FFFFFF', frame: 'neon', rim: [neon, neon] };
    }
    return { bg: even(135, look.colors), ink: look.ink, frame: 'plain', rim: null };
  }
  if (showcase?.kind === 'LEGEND' && showcase.ref in LEGEND_LOOK) {
    const look = LEGEND_LOOK[showcase.ref as LegendCode];
    return { bg: even(180, [look.halo, look.ink]), ink: '#FFFFFF', frame: 'plain', rim: null };
  }
  return null;
}

/** Una Carta 99 conocida en la vitrina: su reverso lleva carboncillo y marco dorado. */
const C99_INK = '#F2E6C4'; // dorado claro: se lee sobre el carboncillo

export const isCard99 = (showcase: Showcase | null | undefined): boolean =>
  showcase?.kind === 'C99' && lookFor(showcase.ref) !== null;

/** La tinta del reverso: la de la carta que se muestra o la del nivel. */
export function showcaseInk(showcase: Showcase | null | undefined, tier: CardTier): string {
  if (isCard99(showcase)) return C99_INK;
  const shown = showcase?.kind === 'TIER' && showcase.ref in TIERS ? (showcase.ref as CardTier) : tier;
  return showcaseSkin(showcase)?.ink ?? TIERS[shown].ink;
}

interface Props {
  showcase: Showcase | null | undefined;
  tier: CardTier; // la lámina si no hay carta elegida (o si es de nivel)
  frameWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function ShowcaseFoil({ showcase, tier, frameWidth = 3, style, children }: Props) {
  if (showcase && isCard99(showcase)) {
    return (
      <View style={styles.face}>
        <Card99Backdrop code={showcase.ref} />
        <View style={[StyleSheet.absoluteFill, style]}>{children}</View>
      </View>
    );
  }
  const skin = showcaseSkin(showcase);
  if (!skin) {
    const shown = showcase?.kind === 'TIER' && showcase.ref in TIERS ? (showcase.ref as CardTier) : tier;
    return (
      <TierFoil tier={shown} frameWidth={frameWidth} style={style}>
        {children}
      </TierFoil>
    );
  }
  return (
    <View style={styles.face}>
      <TierBgLayer
        shape={CARD_SHAPE}
        bg={skin.bg}
        frame={skin.frame}
        frameWidth={frameWidth}
        frameColors={skin.rim ?? undefined}
      />
      <View style={[StyleSheet.absoluteFill, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, backfaceVisibility: 'hidden' },
});
