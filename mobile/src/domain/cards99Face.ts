// Datos de la cara de una Carta 99 que no dependen de React: sigla, tamaño del título y líneas de texto.
import type { Position99 } from './cards99Models.ts';

export const POSITION_ABBR: Record<Position99, string> = {
  GK: 'POR',
  DEF: 'DEF',
  MID: 'MED',
  FWD: 'DEL',
};

// Mayor tamaño entero ≤ start cuyo ancho medido cabe en max; nunca baja de min.
export const titleFontSize = (
  measure: (size: number) => number,
  max = 180,
  start = 22,
  min = 12,
): number => {
  for (let size = start; size > min; size -= 1) {
    if (measure(size) <= max) return size;
  }
  return min;
};

// Nombre que se lee en la carta: sin el artículo del principio, y con los nombres que pidió el dueño.
const FACE_NAME: Record<string, string> = { 'La Cabra': 'GOAT', 'La Tortuga Guerrera': 'Samurái' };
const ARTICLE = /^(el|la|los|las)\s+/i;

export const card99FaceName = (title: string): string =>
  (FACE_NAME[title] ?? title.replace(ARTICLE, '')).toUpperCase();

// Textos que muestra la carta, en orden: media (si hay), sigla de la posición y nombre en mayúsculas.
export const card99Lines = (c: { title: string; position: Position99; media: number | null }): string[] => [
  ...(c.media === null ? [] : [`${c.media}`]),
  POSITION_ABBR[c.position],
  card99FaceName(c.title),
];
