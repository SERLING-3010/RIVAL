// Tipos del arte de las Cartas 99, generado desde los SVG aprobados (scripts/cards99Art.mjs).

/** Matriz a b c d e f de SVG: x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Matrix = [number, number, number, number, number, number];

/** Una figura de la silueta, lista para pintar. */
export interface ArtLayer {
  d: string; // camino SVG; círculos, elipses y rects ya convertidos a camino
  fill: string | null; // '#RRGGBB'; null = sin relleno
  stroke: string | null;
  strokeWidth: number; // 0 si no hay trazo
  opacity: number; // la propia por la de sus grupos, ya multiplicadas
  cap: 'butt' | 'round';
  dash: number[] | null;
  evenOdd: boolean;
  matrix: Matrix | null; // transform de sus grupos, ya compuesto; null = identidad
}

/** Todo lo que la carta necesita para dibujarse: fondo, textura, brillo y silueta. */
export interface Card99Art {
  code: string; // 'C99_LEON'
  title: string; // 'El León', del aria-label «Carta 99 El León»
  position: 'GK' | 'DEF' | 'MID' | 'FWD'; // de la sigla POR/DEF/MED/DEL del SVG
  top: string; // stops del degradado de fondo
  bottom: string;
  tint: [number, number, number]; // RGB 0–1 de la textura (feColorMatrix)
  freq: [number, number]; // baseFrequency (x, y); un valor → los dos iguales
  octaves: number;
  seed: number;
  glow: string; // color del brillo radial (opacidad 0,32 en el centro)
  layers: ArtLayer[]; // la silueta, en orden de pintado
}
