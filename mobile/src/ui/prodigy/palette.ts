// Prototipo (spike) de la familia «Prodigios»: tipos de karma y medidas base de la carta.
// Datos fijos de muestra: no vienen del backend, solo sirven para juzgar el efecto en el teléfono.

export type Karma = 'hero' | 'villain';

export type KarmaLook = {
  tag: string; // etiqueta de karma que se dibuja en la carta
  colors: readonly [string, string, string]; // c0 profundo, c1 principal, c2 núcleo
  halo: string; // contorno oscuro del texto
};

export const KARMA_TAG: Record<Karma, string> = { hero: 'HÉROE', villain: 'VILLANO' };

/** Aspecto de un karma a partir de sus tres colores y el contorno del texto. */
export const karmaLook = (karma: Karma, c0: string, c1: string, c2: string, halo: string): KarmaLook => ({
  tag: KARMA_TAG[karma],
  colors: [c0, c1, c2],
  halo,
});

// La carta se dibuja en coordenadas base 280×400 y se escala al ancho pedido.
export const BASE_W = 280;
export const BASE_H = 400;
