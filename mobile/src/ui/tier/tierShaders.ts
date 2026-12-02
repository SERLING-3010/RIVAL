// Fondos animados en la GPU de las cartas de nivel (convención de uniformes de ../legend/uniforms).
// Las que no tienen sombreador todavía se dibujan con su lámina SVG (TierBg + TierEffects).
import type { CardTier } from '../../domain/cardTiers';
import * as bronce from './shaders/bronce';
import * as oro from './shaders/oro';
import * as oroBrillante from './shaders/oro_brillante';
import * as plata from './shaders/plata';
import * as alejandrita from './shaders/alejandrita';
import * as corona from './shaders/corona';
import * as diamante from './shaders/diamante';
import * as diamanteRojo from './shaders/diamante_rojo';
import * as elite from './shaders/elite';
import * as esmeralda from './shaders/esmeralda';
import * as fantasia from './shaders/fantasia';
import * as galaxia from './shaders/galaxia';
import * as grandidierita from './shaders/grandidierita';
import * as padparadscha from './shaders/padparadscha';
import * as painita from './shaders/painita';
import * as prisma from './shaders/prisma';
import * as rubi from './shaders/rubi';
import * as serendibita from './shaders/serendibita';
import * as taaffeita from './shaders/taaffeita';

export type TierShader = { sksl: string; colors: readonly string[] };

const pick = (m: { SKSL: string; COLORS: readonly string[] }): TierShader => ({ sksl: m.SKSL, colors: m.COLORS });

export const TIER_SHADERS: Partial<Record<CardTier, TierShader>> = {
  BRONCE: pick(bronce),
  PLATA: pick(plata),
  ORO: pick(oro),
  ORO_BRILLANTE: pick(oroBrillante),
  RUBI: pick(rubi),
  ESMERALDA: pick(esmeralda),
  DIAMANTE: pick(diamante),
  PADPARADSCHA: pick(padparadscha),
  ALEJANDRITA: pick(alejandrita),
  FANTASIA: pick(fantasia),
  GRANDIDIERITA: pick(grandidierita),
  SERENDIBITA: pick(serendibita),
  PAINITA: pick(painita),
  TAAFFEITA: pick(taaffeita),
  DIAMANTE_ROJO: pick(diamanteRojo),
  CORONA: pick(corona),
  PRISMA: pick(prisma),
  GALAXIA: pick(galaxia),
  ELITE: pick(elite),
};
