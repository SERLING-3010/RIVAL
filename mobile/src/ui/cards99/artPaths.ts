// Convierte las capas del arte a SkPath. Interpretar un camino SVG es caro, así que se hace
// una sola vez por carta (caché por `art.code`) y las listas reutilizan los mismos caminos.
import { Skia } from '@shopify/react-native-skia';
import type { SkPath } from '@shopify/react-native-skia';

import type { ArtLayer, Card99Art } from './artTypes';

export type ArtPath = { path: SkPath; layer: ArtLayer };

const cache = new Map<string, ArtPath[]>();

export const artPaths = (art: Card99Art): ArtPath[] => {
  const hit = cache.get(art.code);
  if (hit) return hit;
  const entries: ArtPath[] = [];
  for (const layer of art.layers) {
    const path = Skia.Path.MakeFromSVGString(layer.d);
    // Un camino que no se entiende se omite: la carta se dibuja igual, sin esa figura.
    if (path) entries.push({ path, layer });
  }
  cache.set(art.code, entries);
  return entries;
};
