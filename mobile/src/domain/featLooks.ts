// Diseño de cada carta de hazaña (Sprint 31): tres familias propias de RIVAL, como en el lienzo.
// Luz (ataque): neón sobre negro. Metal (defensa): metal cepillado y grabado. Lámina (todos): color con bandas.

export type FeatFamily = 'LUZ' | 'METAL' | 'LAMINA';

export type EmblemKey =
  | 'peak'
  | 'flame'
  | 'two'
  | 'target'
  | 'three'
  | 'grid'
  | 'head'
  | 'boot'
  | 'bolt'
  | 'brain'
  | 'trophy'
  | 'wall'
  | 'lock'
  | 'shield'
  | 'chain'
  | 'shieldBall'
  | 'hand'
  | 'ball'
  | 'star'
  | 'calendar'
  | 'infinity'
  | 'clock'
  | 'crown'
  | 'knight' // Sprint 34: hazañas del DT
  | 'sprout'
  | 'armband'
  | 'double';

export interface FeatLook {
  family: FeatFamily;
  colors: string[]; // degradado de la lámina (Luz: un solo color de neón)
  ink: string; // texto y emblema
  tab: string; // pestaña de abajo con el nombre
  tabInk: string;
  band?: string; // Lámina: banda de las esquinas
  emblem?: EmblemKey;
  text?: string; // en vez de emblema: "5×5", "1-0", "25", "20"
}

const luz = (color: string, emblem?: EmblemKey, text?: string): FeatLook => ({
  family: 'LUZ',
  colors: [color],
  ink: '#FFFFFF',
  tab: color,
  tabInk: '#030406',
  emblem,
  text,
});

const metal = (
  hi: string,
  mid: string,
  lo: string,
  ink: string,
  emblem?: EmblemKey,
  text?: string,
): FeatLook => ({
  family: 'METAL',
  colors: [hi, mid, hi, mid, lo],
  ink,
  tab: lo,
  tabInk: hi,
  emblem,
  text,
});

const lamina = (
  colors: string[],
  ink: string,
  tab: string,
  band: string,
  emblem: EmblemKey | undefined,
  text?: string,
): FeatLook => ({
  family: 'LAMINA',
  colors,
  ink,
  tab,
  tabInk: '#FFFFFF',
  band,
  emblem,
  text,
});

export const FEAT_LOOK: Record<string, FeatLook> = {
  MANIATICO: luz('#22D3EE', undefined, '5×5'),
  PEAK: luz('#FF3B3B', 'peak'),
  RACHA_FUEGO: luz('#C084FC', 'flame'),
  DOBLETE_SERIE: luz('#22C55E', 'two'),
  CAZADOR: luz('#F59E0B', 'target'),
  TRES_DE_TRES: luz('#F472B6', 'three'),
  REPERTORIO: luz('#3B82F6', 'grid'),
  CABEZA_ORO: luz('#E0F2FE', 'head'),
  PIERNA_MAESTRA: luz('#A3E635', 'boot'),
  DECISIVO: luz('#FB923C', 'bolt'),
  CEREBRO: luz('#2DD4BF', 'brain'),
  GOLEADOR_COPA: luz('#FACC15', 'trophy'),
  MURALLA: metal('#F7E3A1', '#C99A35', '#7A5A17', '#2A1C04', 'wall'),
  CERROJO: metal('#F4F6F8', '#A9B3BA', '#5B666D', '#151B20', 'lock'),
  INQUEBRANTABLE: metal('#F2C2A2', '#B8714A', '#6B3A20', '#2A1206', 'shield'),
  CANDADO: metal('#C7DDF7', '#5B86B8', '#22416A', '#0B1830', 'chain'),
  MINIMO_JUSTO: metal('#6B7280', '#26292E', '#0B0C0E', '#E5E7EB', undefined, '1-0'),
  ULTIMO_HOMBRE: metal('#A7F3D0', '#1F9D6A', '#0B4D33', '#052016', 'shieldBall'),
  MANOS_HIERRO: metal('#FBC4C4', '#C0182F', '#650A18', '#FFF1F2', 'hand'),
  DEFENSA_GOLEADOR: metal('#E9D5FF', '#8B5CF6', '#3B1A7A', '#FAF5FF', 'ball'),
  ARQUERO_GOLEADOR: metal('#FFFFFF', '#E6E1D6', '#B9B2A2', '#2B2618', 'star'),
  VALLA_CENTENARIA: metal('#F3CFA9', '#B07945', '#6E4424', '#2A1608', undefined, '25'),
  GUARDIAN_COPA: metal('#9CA3AF', '#3F454D', '#1F2329', '#F3F4F6', 'trophy'),
  DEFENSA_TEMPORADA: metal('#FFFFFF', '#D9DEE4', '#8D96A0', '#1B2229', 'calendar'),
  HIERRO: lamina(['#7FF5D9', '#B7A6FF', '#FFB8DF'], '#0F172A', '#1E293B', '#0F766E', undefined, '20'),
  INVICTO: lamina(['#FF9A3C', '#F05A28', '#C2185B'], '#2A0A0A', '#5B0E1E', '#FFB4A2', 'infinity'),
  GANADOR_SERIAL: lamina(['#38BDF8', '#1D4ED8', '#172554'], '#F0F9FF', '#0B1A40', '#7DD3FC', 'star'),
  PUNTUAL: lamina(['#FDE68A', '#F59E0B', '#B45309'], '#2A1600', '#78350F', '#FEF3C7', 'clock'),
  FIGURA: lamina(['#6EE7B7', '#10B981', '#065F46'], '#022C22', '#064E3B', '#D1FAE5', 'crown'),
  CAMPEON_TOTAL: lamina(
    ['#FDE2E4', '#E0C3FC', '#BDE0FE', '#FDF4B0'],
    '#1E1B4B',
    '#312E81',
    '#A78BFA',
    'trophy',
  ),
};

const FALLBACK: FeatLook = luz('#2BD46B', 'star');

export const featLook = (code: string): FeatLook => FEAT_LOOK[code] ?? FALLBACK;
