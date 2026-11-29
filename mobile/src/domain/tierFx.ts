// Fondo y efectos de cada carta (Sprint 35): copiados del lienzo «RIVAL — propuesta de diseño» (tablero
// «Cartas: básicas por media y especiales por hazañas»), nivel por nivel. El Bronce no tiene brillo.

import type { CardTier } from './cardTiers.ts';

export type Stop = [string, number]; // color y posición (0 a 1)

/** Degradado lineal con ángulo de CSS, radial con su centro y radios, y manchas encima (Galaxia). */
export interface TierBg {
  kind: 'linear' | 'radial';
  angle?: number; // grados, como en CSS (0 = hacia arriba, 90 = hacia la derecha)
  center?: [number, number]; // radial: centro en fracciones de la carta
  radius?: [number, number]; // radial: radios en fracciones del ancho y del alto
  stops: Stop[];
  blobs?: { center: [number, number]; radius: [number, number]; color: string }[];
}

export type Texture =
  | 'stripes'
  | 'goldFrame'
  | 'facets'
  | 'crosshatch'
  | 'ring'
  | 'rays'
  | 'glass'
  | 'vstripes'
  | 'crownFrame'
  | 'prismRays';

export interface TierFx {
  bg: TierBg;
  texture: Texture | null;
  sweep: [string, number] | null; // franja que recorre: color y segundos por vuelta
  holo: { opacity: number; seconds: number; colors?: string[] } | null; // tornasol que corre
  stars: string | null; // destellos que titilan
  pulse: [string, number] | null; // resplandor interior que late: color y segundos
  shift: Stop[] | null; // segunda lámina que aparece y desaparece (Alejandrita)
  aurora: boolean; // aurora que va y viene (Élite)
  frame: 'plain' | 'gold' | 'white' | 'spin' | 'neon';
}

const lin = (angle: number, ...stops: Stop[]): TierBg => ({ kind: 'linear', angle, stops });
const rad = (center: [number, number], radius: [number, number], ...stops: Stop[]): TierBg => ({
  kind: 'radial',
  center,
  radius,
  stops,
});
/** Los degradados cónicos del lienzo se dibujan aquí como lineales con las mismas paradas. */
const even = (angle: number, colors: string[]): TierBg =>
  lin(angle, ...colors.map((c, i): Stop => [c, i / (colors.length - 1)]));
const fx = (bg: TierBg, more: Partial<TierFx> = {}): TierFx => ({
  bg,
  texture: null,
  sweep: null,
  holo: null,
  stars: null,
  pulse: null,
  shift: null,
  aurora: false,
  frame: 'plain',
  ...more,
});
const W = '#FFFFFF';
const GOLD = lin(135, ['#FFF3C4', 0], ['#C99A35', 0.3], ['#FBE7A1', 0.5], ['#A87A22', 0.74], ['#F1D27A', 1]);

// prettier-ignore
export const TIER_FX: Record<CardTier, TierFx> = {
  BRONCE: fx(lin(160, ['#D9A374', 0], ['#A26B3F', 0.55], ['#8A5A35', 1])),
  PLATA: fx(lin(150, ['#FFFFFF', 0], ['#A9B3BA', 0.35], ['#F2F5F7', 0.55], ['#8C979E', 1]),
    { texture: 'stripes', sweep: ['rgba(255,255,255,0.45)', 5] }),
  ORO: fx(GOLD, { texture: 'goldFrame', sweep: ['rgba(255,255,255,0.6)', 3.6] }),
  ORO_BRILLANTE: fx(GOLD, { frame: 'white', texture: 'facets', holo: { opacity: 0.38, seconds: 3.5 }, stars: W }),
  RUBI: fx(rad([0.3, 0.2], [1.2, 0.9], ['#FF6B7A', 0], ['#C0182F', 0.45], ['#6E0B1B', 1]),
    { texture: 'crosshatch', sweep: ['rgba(255,190,200,0.55)', 3.2] }),
  ESMERALDA: fx(lin(160, ['#46E0A0', 0], ['#0E8F5A', 0.45], ['#05402A', 1]),
    { texture: 'ring', sweep: ['rgba(200,255,225,0.5)', 3] }),
  DIAMANTE: fx(even(210, ['#E8FAFF', '#8FD8F5', '#FFFFFF', '#5BB8E0', '#DDF6FF', '#7CCBEB', '#E8FAFF']),
    { texture: 'facets', sweep: ['rgba(255,255,255,0.85)', 2.8], stars: W }),
  PADPARADSCHA: fx(rad([0.4, 0.3], [1.1, 0.9], ['#FFD3B6', 0], ['#FF9A8B', 0.4], ['#FF6A88', 0.75], ['#E0507A', 1]),
    { texture: 'rays', sweep: ['rgba(255,240,230,0.6)', 2.8] }),
  ALEJANDRITA: fx(lin(160, ['#3FD19A', 0], ['#0F7A55', 0.6], ['#064A33', 1]),
    { shift: [['#E07AC8', 0], ['#8E2C8A', 0.6], ['#4A0E4E', 1]], sweep: ['rgba(255,255,255,0.45)', 3] }),
  FANTASIA: fx(lin(135, ['#8EC5FF', 0], ['#C8E2FF', 0.45], ['#FFC8E6', 0.55], ['#FF8EC8', 1]),
    { texture: 'facets', holo: { opacity: 0.3, seconds: 3.5 }, stars: W }),
  GRANDIDIERITA: fx(lin(160, ['#BEFFF8', 0], ['#5FD3C7', 0.4], ['#2C9C9A', 0.8]),
    { texture: 'glass', sweep: ['rgba(255,255,255,0.7)', 2.6] }),
  SERENDIBITA: fx(rad([0.3, 0.2], [1.2, 0.9], ['#1D4F5A', 0], ['#0B2433', 0.55], ['#050C14', 1]),
    { stars: '#BFEFFF', sweep: ['rgba(127,184,201,0.4)', 3.4] }),
  PAINITA: fx(lin(160, ['#F2A15E', 0], ['#B4492B', 0.5], ['#5E1E10', 1]),
    { texture: 'vstripes', sweep: ['rgba(255,210,170,0.6)', 2.4], pulse: ['rgba(255,150,80,0.8)', 2.6] }),
  TAAFFEITA: fx(lin(150, ['#E3C6F2', 0], ['#B58AC6', 0.35], ['#7A4C9E', 0.7], ['#4A2A68', 1]),
    { holo: { opacity: 0.35, seconds: 3.5 }, pulse: ['rgba(230,200,255,0.9)', 3] }),
  DIAMANTE_ROJO: fx(even(200, ['#FF5C77', '#9E0022', '#FF2E4D', '#5A0012', '#FF7A90', '#B3002A', '#FF5C77']),
    { texture: 'facets', stars: '#FFE0E6', pulse: ['rgba(255,40,80,0.95)', 1.8] }),
  CORONA: fx(lin(160, ['#1A1A1A', 0], ['#050505', 0.7]),
    { frame: 'gold', texture: 'crownFrame', sweep: ['rgba(246,222,146,0.45)', 3.2] }),
  PRISMA: fx(even(115, ['#2BD46B', '#7AE0FF', '#C77DFF', '#FF8EC8', '#FFE27A', '#2BD46B']), {
    frame: 'white', texture: 'prismRays', stars: W,
    holo: { opacity: 1, seconds: 4, colors: ['#2BD46B', '#7AE0FF', '#C77DFF', '#FF8EC8', '#FFE27A', '#2BD46B'] },
  }),
  GALAXIA: fx({ kind: 'linear', angle: 180, stops: [['#03060F', 0], ['#03060F', 1]], blobs: [
    { center: [0.35, 0.35], radius: [0.6, 0.45], color: 'rgba(43,212,107,0.55)' },
    { center: [0.7, 0.65], radius: [0.5, 0.4], color: 'rgba(122,124,255,0.5)' },
  ] }, { frame: 'spin', stars: W }),
  ELITE: fx(rad([0.5, 0], [1.2, 0.8], ['#0E2A1C', 0], ['#030605', 0.7]),
    { frame: 'neon', aurora: true, stars: '#F6DE92', pulse: ['rgba(43,212,107,1)', 2.2] }),
};

/** El color del marco del lienzo (Galaxia gira entre varios). */
export const FRAME_COLOR: Record<TierFx['frame'], string | null> = {
  plain: null,
  gold: '#D9B24E',
  white: '#FFF8E0',
  spin: '#7AE0FF',
  neon: '#2BD46B',
};
