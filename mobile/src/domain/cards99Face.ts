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

// Mayor tamaño entero ≤ start cuyo ancho medido cabe en max; nunca baja de min.
export const titleFontSize = (
  measure: (size: number) => number,
  max = 200,
  start = 22,
  min = 12,
): number => {
  for (let size = start; size > min; size -= 1) {
    if (measure(size) <= max) return size;
  }
  return min;
};

// Textos que muestra la carta, en orden: media (si hay), sigla de la posición y título en mayúsculas.
export const card99Lines = (c: { title: string; position: Position99; media: number | null }): string[] => [
  ...(c.media === null ? [] : [`${c.media}`]),
  POSITION_ABBR[c.position],
  c.title.toUpperCase(),
];
