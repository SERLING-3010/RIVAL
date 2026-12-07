// Cartas «Prodigios»: aspecto de cada lado del karma y medidas base de la carta.
// El lado del karma es el del dominio (KarmaSide); aquí solo se decide cómo se ve.
import type { KarmaSide } from '../../domain/prodigyModels';

export type KarmaLook = {
  tag: string; // etiqueta de karma que se dibuja en la carta
  word: string; // la misma palabra para lectores de pantalla («Héroe», «Villano»)
  colors: readonly [string, string, string]; // c0 profundo, c1 principal, c2 núcleo
  halo: string; // contorno oscuro del texto
};

export const KARMA_TAG: Record<KarmaSide, string> = { HEROE: 'HÉROE', VILLANO: 'VILLANO' };
export const KARMA_WORD: Record<KarmaSide, string> = { HEROE: 'Héroe', VILLANO: 'Villano' };

/** Aspecto de un lado a partir de sus tres colores y el contorno del texto. */
export const karmaLook = (side: KarmaSide, c0: string, c1: string, c2: string, halo: string): KarmaLook => ({
  tag: KARMA_TAG[side],
  word: KARMA_WORD[side],
  colors: [c0, c1, c2],
  halo,
});

// La carta se dibuja en coordenadas base 280×400 y se escala al ancho pedido.
export const BASE_W = 280;
export const BASE_H = 400;
