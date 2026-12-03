// Cartas del DT, familia «Pizarra» (Sprint 34): niveles básicos con marco de metal y diez hazañas con
// marco de madera y tiza de color propio.

import type { BaseTier } from './cardModels.ts';
import type { EmblemKey } from './featLooks.ts';

export interface CoachFeatLook {
  name: string;
  chalk: string; // color de tiza de la carta
  emblem: EmblemKey;
}

export const COACH_FEATS: Record<string, CoachFeatLook> = {
  DT_ESTRATEGA: { name: 'Estratega', chalk: '#7DD3FC', emblem: 'knight' },
  DT_MURO: { name: 'Muro Táctico', chalk: '#A7F3D0', emblem: 'wall' },
  DT_MAQUINA: { name: 'Máquina de Goles', chalk: '#FCA5A5', emblem: 'ball' },
  DT_INVICTO: { name: 'Invicto en el Banco', chalk: '#C4B5FD', emblem: 'infinity' },
  DT_FORMADOR: { name: 'Formador', chalk: '#BEF264', emblem: 'sprout' },
  DT_LIDER: { name: 'Líder del Vestuario', chalk: '#FDBA74', emblem: 'armband' },
  DT_RELOJ: { name: 'Reloj Suizo', chalk: '#F9A8D4', emblem: 'clock' },
  DT_LIGA: { name: 'Campeón de Liga', chalk: '#FDE68A', emblem: 'trophy' },
  DT_COPA: { name: 'Rey de Copas', chalk: '#FCD34D', emblem: 'crown' },
  DT_DOBLETE: { name: 'Doblete', chalk: '#F6DE92', emblem: 'double' },
};

/** Marco de metal de cada nivel básico del DT: [claro, oscuro]. */
export const COACH_TIER_METAL: Record<BaseTier, [string, string]> = {
  BRONCE: ['#E2A77A', '#8A5A35'],
  PLATA: ['#E6ECF0', '#8C979E'],
  ORO: ['#FBE7A1', '#A87A22'],
  ORO_BRILLANTE: ['#FFF3C4', '#C99A35'],
};

export const COACH_TIER_LABEL: Record<BaseTier, string> = {
  BRONCE: 'DT · BRONCE',
  PLATA: 'DT · PLATA',
  ORO: 'DT · ORO',
  ORO_BRILLANTE: 'DT · ORO BRILLANTE',
};

export const coachFeatName = (code: string): string => COACH_FEATS[code]?.name ?? code;
