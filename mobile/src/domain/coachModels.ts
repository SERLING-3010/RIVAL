// Carta del DT (Sprint 33): media, nivel, formación y atributos que salen de los partidos que dirige.

import type { Attribute } from './attributeModels.ts';
import { attributeStats } from './attributeModels.ts';
import type { BaseTier, CardFaceData } from './cardModels.ts';
import type { FeatCard } from './featModels.ts';
import { initials } from './cardModels.ts';

export interface CoachCard {
  user_id: number;
  display_name: string;
  formation: string | null;
  style: string | null;
  teams: string[];
  media: number;
  tier: BaseTier;
  attributes: Attribute[];
  calibration_left: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  titles: number;
  rating_average: number | null;
  rating_votes: number;
  feat_bonus: number; // Sprint 34: ventaja de sus hazañas, ya sumada (tope +10)
  feats: FeatCard[];
}

export interface CoachToRate {
  contract_id: number;
  coach_id: number;
  coach_name: string;
  kickoff_at: string;
}

export const STYLE_LABEL: Record<string, string> = {
  ATTACKING: 'Ofensivo',
  BALANCED: 'Equilibrado',
  DEFENSIVE: 'Defensivo',
  COUNTER: 'Contragolpe',
  POSSESSION: 'Posesión',
};

export const COACH_NOTE =
  'Suben con los partidos que diriges: ganar, goles a favor y en contra, cómo califican a tus jugadores, ' +
  'la calificación que te da un jugador sorteado y la organización (convocatoria, planilla completa y check-ins). ' +
  'Con media 75 o más suben a la mitad de ritmo, y con 85 o más, a un cuarto.';

/** El frente: la misma lámina de los jugadores, con "DT" como posición; la formación va en la pizarra. */
export function coachFace(c: CoachCard): CardFaceData {
  return {
    media: c.media,
    position: 'DT',
    crest: c.teams[0] ? initials(c.teams[0]) : '—',
    tier: c.tier,
    name: c.display_name,
    stats: attributeStats(c.attributes),
  };
}

/** Los hechos del reverso, con las siglas en inglés como los de la carta del jugador. */
export function coachFacts(c: CoachCard): { value: string; label: string }[] {
  return [
    { value: String(c.matches), label: 'MP' },
    { value: String(c.wins), label: 'W' },
    { value: String(c.draws), label: 'D' },
    { value: String(c.losses), label: 'L' },
    { value: String(c.titles), label: 'TTL' },
    { value: c.rating_average === null ? '–' : c.rating_average.toFixed(1).replace('.', ','), label: 'RTG' },
  ];
}

/** "2-3-1" → [1, 2, 3, 1]: el arquero y las líneas, de atrás hacia adelante. */
export function formationLines(formation: string | null): number[] {
  if (!formation || !/^\d(-\d){1,4}$/.test(formation)) return [];
  return [1, ...formation.split('-').map(Number)];
}

/** Los puntos de la formación en el pizarrón de la carta (caja de 210 × 305): arquero abajo, ataque arriba. */
export function formationDots(formation: string | null): { x: number; y: number; key: string }[] {
  const rows = formationLines(formation);
  return rows.flatMap((n, r) =>
    Array.from({ length: n }, (_, i) => ({
      x: 104 + (88 * (i + 1)) / (n + 1),
      y: 138 - (r * 96) / Math.max(rows.length - 1, 1),
      key: `${r}-${i}`,
    })),
  );
}
