// Atributos del jugador (Sprint 30): siglas propias en inglés; la media sale de ellos según la posición.

export type AttributeKind = 'GK' | 'DEF' | 'MID' | 'FWD' | 'COACH'; // COACH: carta del DT (Sprint 33)

export interface Attribute {
  code: string; // SPD, FIN, PAS, CTL, TKL, STR o, el arquero, SAV, CTH, 1V1, AIR, DST, COM
  value: number; // 1 a 99
  progress: number; // 0 a 99 % hacia el siguiente punto
}

export const ATTRIBUTE_NAME: Record<string, string> = {
  SPD: 'Velocidad',
  FIN: 'Remate',
  PAS: 'Pase',
  CTL: 'Control',
  TKL: 'Marca',
  STR: 'Fuerza',
  SAV: 'Atajadas',
  CTH: 'Agarre',
  '1V1': 'Mano a mano',
  AIR: 'Juego aéreo',
  DST: 'Saque',
  COM: 'Mando del área',
  WIN: 'Ganar',
  ATK: 'Ataque',
  DEF: 'Defensa',
  DEV: 'Desarrollo',
  LEA: 'Liderazgo',
  ORG: 'Organización',
};

export const KIND_LABEL: Record<AttributeKind, string> = {
  GK: 'Arquero',
  DEF: 'Defensa',
  MID: 'Mediocampista',
  FWD: 'Delantero',
  COACH: 'DT',
};

export const STAR_HINT = ['Mucho peor que su nivel', 'Peor', 'Normal', 'Mejor', 'Mucho mejor'] as const;

/** Las seis en el orden de la carta: la grilla llena por filas, así que se intercalan las dos columnas. */
export function frontOrder<T>(six: T[]): T[] {
  return [0, 3, 1, 4, 2, 5].map((i) => six[i]).filter((x): x is T => x !== undefined);
}

export function attributeStats(attrs: Attribute[]): { value: string; label: string }[] {
  return frontOrder(attrs.map((a) => ({ value: String(a.value), label: a.code })));
}

/** "12 % para SPD 55". */
export function progressText(a: Attribute): string {
  return `${a.progress} % para ${a.code} ${Math.min(a.value + 1, 99)}`;
}

/** Estrellas válidas: seis valores del 1 al 5. */
export function validStars(stars: number[]): boolean {
  return stars.length === 6 && stars.every((s) => Number.isInteger(s) && s >= 1 && s <= 5);
}
