// Fondos animados en la GPU de las cartas de nivel (convención de uniformes de ../legend/uniforms).
// Las que no tienen sombreador todavía se dibujan con su lámina SVG (TierBg + TierEffects).
import type { CardTier } from '../../domain/cardTiers';
import * as rubi from './shaders/rubi';

export type TierShader = { sksl: string; colors: readonly string[] };

export const TIER_SHADERS: Partial<Record<CardTier, TierShader>> = {
  RUBI: { sksl: rubi.SKSL, colors: rubi.COLORS },
};
