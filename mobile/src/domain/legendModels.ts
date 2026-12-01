// Láminas de leyenda: ocho cartas que se ganan cumpliendo diez objetivos (espejo de LegendOut del backend).

export type LegendCode =
  | 'LEYENDA_FUEGO'
  | 'LEYENDA_HIELO'
  | 'LEYENDA_RAYO'
  | 'LEYENDA_TITAN'
  | 'LEYENDA_HURACAN'
  | 'LEYENDA_VENENO'
  | 'LEYENDA_FANTASMA'
  | 'LEYENDA_ECLIPSE';

export interface LegendGoal {
  title: string;
  live: boolean; // solo cuenta en partidos en vivo
  current: number;
  target: number;
  done: boolean;
}

export interface Legend {
  code: LegendCode;
  title: string;
  earned_at: string | null;
  goals: LegendGoal[];
  eligible: boolean;
}

export interface LegendLook {
  title: string;
  tag: string;
  ink: string;
  halo: string;
  accent: string;
}

/** Colores del lienzo aprobado. */
export const LEGEND_LOOK: Record<LegendCode, LegendLook> = {
  LEYENDA_FUEGO: { title: 'En Llamas', tag: 'racha de fuego', ink: '#B33A00', halo: '#2A0600', accent: '#FFC21A' },
  LEYENDA_HIELO: { title: 'Bajo Cero', tag: 'sangre fría', ink: '#0D4C73', halo: '#041A2A', accent: '#9FE3FF' },
  LEYENDA_RAYO: { title: 'Tormenta Eléctrica', tag: 'eléctrica', ink: '#5B26C9', halo: '#120633', accent: '#FFF27A' },
  LEYENDA_TITAN: { title: 'Titán', tag: 'la muralla', ink: '#7A5A12', halo: '#1C1A17', accent: '#FFD36A' },
  LEYENDA_HURACAN: { title: 'Huracán', tag: 'categoría 5', ink: '#0E6E86', halo: '#04151C', accent: '#BDF2FF' },
  LEYENDA_VENENO: { title: 'Veneno', tag: 'letal', ink: '#0F7A3B', halo: '#020403', accent: '#B6FF3B' },
  LEYENDA_FANTASMA: { title: 'Fantasma', tag: 'aparece', ink: '#5B4FA0', halo: '#120F26', accent: '#DCD8FF' },
  LEYENDA_ECLIPSE: { title: 'Eclipse', tag: 'de visitante', ink: '#9A6A00', halo: '#000000', accent: '#FFE7A0' },
};

export const legendProgress = (l: Legend): { done: number; total: 10 } => ({
  done: l.goals.filter((g) => g.done).length,
  total: 10,
});
