// Prototipo (spike) de la familia «Prodigios»: carta «Voltaje» en sus dos versiones de karma.
// Datos fijos de muestra: no vienen del backend, solo sirven para juzgar el efecto en el teléfono.

export type Karma = 'hero' | 'villain';

export type KarmaLook = {
  tag: string; // etiqueta de karma que se dibuja en la carta
  colors: readonly [string, string, string]; // c0 profundo, c1 eléctrico, c2 núcleo
  halo: string; // contorno oscuro del texto
};

export const KARMA_LOOK: Record<Karma, KarmaLook> = {
  hero: { tag: 'HÉROE', colors: ['#02081A', '#3FA9FF', '#E6F6FF'], halo: '#020A1F' },
  villain: { tag: 'VILLANO', colors: ['#1A0202', '#FF2A2A', '#FFD0D0'], halo: '#1F0202' },
};

export const VOLTAJE = {
  media: '95',
  position: 'DC',
  label: 'VOLTAJE',
  name: 'PRODIGIO',
  stats: ['VEL 97 · REG 93 · TIR 91', 'PAS 88 · FÍS 84 · DEF 52'],
} as const;

// La carta se dibuja en coordenadas base 280×400 y se escala al ancho pedido.
export const BASE_W = 280;
export const BASE_H = 400;
