// Datos de la cara de una Carta 99 que no dependen de React: sigla y tamaño del título.
import type { Position99 } from './cards99Models.ts';

export const POSITION_ABBR: Record<Position99, string> = {
  GK: 'POR',
  DEF: 'DEF',
  MID: 'MED',
  FWD: 'DEL',
};

// Tamaño del título en el viewBox 280 × 400 según cuántas letras tiene.
export const titleSize = (title: string): number => {
  const n = title.length;
  if (n <= 11) return 30;
  if (n <= 13) return 26;
  if (n <= 16) return 22;
  return 19;
};
