// Convención de uniformes de los sombreadores de leyenda (la siguen los de la Tarea 8):
//   uniform float  time;        // segundos desde que se montó el lienzo (2,5 fijo con «reducir movimiento»)
//   uniform float2 resolution;  // ancho y alto del lienzo en puntos
//   uniform half4  c0, c1, c2;  // colores de la lámina en RGBA 0–1
// Si llegan menos de 3 colores, los que faltan repiten el último; sin colores, negro.
// El sombreador puede no declarar alguno: Skia ignora los uniformes que sobran.

export type Vec4 = [number, number, number, number];

export type ColorUniforms = { c0: Vec4; c1: Vec4; c2: Vec4 };

export const STILL_TIME = 2.5;

const BLACK: Vec4 = [0, 0, 0, 1];

// «#rgb», «#rrggbb» o «#rrggbbaa» → [r, g, b, a] en 0–1; lo que no se entienda, negro.
export const hexToVec4 = (hex: string): Vec4 => {
  const raw = hex.trim().replace(/^#/, '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(full)) return [...BLACK];
  const part = (i: number): number => parseInt(full.slice(i, i + 2), 16) / 255;
  return [part(0), part(2), part(4), full.length === 8 ? part(6) : 1];
};

export const colorUniforms = (colors: readonly string[]): ColorUniforms => {
  const vecs = colors.slice(0, 3).map(hexToVec4);
  const at = (i: number): Vec4 => vecs[Math.min(i, vecs.length - 1)] ?? [...BLACK];
  return { c0: at(0), c1: at(1), c2: at(2) };
};
