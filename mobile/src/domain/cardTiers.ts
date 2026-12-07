// Cartas (Sprint 23): cuatro básicas por media y quince especiales por media + hazañas. El backend
// decide cuál tiene cada jugador; aquí solo vive cómo se ve cada una. Nada se compra.

export const BASE_CODES = ['BRONCE', 'PLATA', 'ORO', 'ORO_BRILLANTE'] as const;
export const SPECIAL_CODES = [
  'RUBI',
  'ESMERALDA',
  'DIAMANTE',
  'PADPARADSCHA',
  'ALEJANDRITA',
  'FANTASIA',
  'GRANDIDIERITA',
  'SERENDIBITA',
  'PAINITA',
  'TAAFFEITA',
  'DIAMANTE_ROJO',
  'CORONA',
  'PRISMA',
  'GALAXIA',
  'ELITE',
] as const;
export const TIER_CODES = [...BASE_CODES, ...SPECIAL_CODES] as const;

export type BaseTier = (typeof BASE_CODES)[number];
export type SpecialTier = (typeof SPECIAL_CODES)[number];
export type CardTier = BaseTier | SpecialTier;
export type Rarity = 'BÁSICA' | 'RARA' | 'ÉPICA' | 'MÍTICA' | 'LEGENDARIA' | 'SUPREMA' | 'ÚNICA';

export interface TierLook {
  label: string;
  rarity: Rarity;
  media: number; // media desde la que se tiene (básicas) o mínima (especiales)
  ink: string; // color del texto sobre la lámina
  swatch: string; // color de la casilla del álbum
  emblem: 'crown' | 'neon' | null;
}

// El fondo y los efectos de cada carta están en `tierFx.ts`, copiados del lienzo (Sprint 35).
function t(
  label: string,
  rarity: Rarity,
  media: number,
  ink: string,
  swatch: string,
  emblem: TierLook['emblem'] = null,
): TierLook {
  return { label, rarity, media, ink, swatch, emblem };
}

const D = '#1A1206';
const W = '#FFFFFF';

// prettier-ignore
export const TIERS: Record<CardTier, TierLook> = {
  BRONCE: t('Bronce', 'BÁSICA', 0, D, '#B07945'),
  PLATA: t('Plata', 'BÁSICA', 65, '#1E2328', '#C9D3D9'),
  ORO: t('Oro común', 'BÁSICA', 75, D, '#E6C25C'),
  ORO_BRILLANTE: t('Oro brillante', 'ÚNICA', 80, D, '#FFE27A'),
  RUBI: t('Rubí', 'RARA', 75, W, '#D0213C'),
  ESMERALDA: t('Esmeralda', 'RARA', 75, W, '#13A86A'),
  DIAMANTE: t('Diamante', 'ÉPICA', 78, '#0B2230', '#9FE3FF'),
  PADPARADSCHA: t('Zafiro Padparadscha', 'ÉPICA', 78, D, '#FF8A8A'),
  ALEJANDRITA: t('Alejandrita', 'ÉPICA', 80, W, '#7B4BB0'),
  FANTASIA: t('Diamante Fantasía', 'MÍTICA', 80, D, '#B7C8FF'),
  GRANDIDIERITA: t('Grandidierita', 'MÍTICA', 82, '#06302E', '#4FC6BA'),
  SERENDIBITA: t('Serendibita', 'MÍTICA', 82, '#E6F4F7', '#123446'),
  PAINITA: t('Painita', 'LEGENDARIA', 84, '#FFF4EC', '#C0582E'),
  TAAFFEITA: t('Taaffeíta', 'LEGENDARIA', 85, W, '#A07AC0'),
  DIAMANTE_ROJO: t('Diamante Rojo', 'LEGENDARIA', 86, W, '#E0193B'),
  CORONA: t('Corona', 'SUPREMA', 87, '#F6DE92', '#C99A35', 'crown'),
  PRISMA: t('Prisma', 'SUPREMA', 88, '#06120C', '#C77DFF'),
  GALAXIA: t('Galaxia', 'SUPREMA', 90, '#EAF5EE', '#1E2A6E'),
  ELITE: t('Élite', 'ÚNICA', 92, '#B9F5CF', '#2BD46B', 'neon'),
};

export const TIER_LABEL = Object.fromEntries(TIER_CODES.map((c) => [c, TIERS[c].label])) as Record<
  CardTier,
  string
>;
