// Los atributos de la carta, de dos en dos por línea, para el pie de la lámina de leyenda.

import type { Stat } from './cardModels.ts';

export function legendAttributes(stats: Stat[]): string[] {
  const parts = stats.map((s) => `${s.value} ${s.label}`);
  const lines: string[] = [];
  for (let i = 0; i < parts.length; i += 2) lines.push(parts.slice(i, i + 2).join(' · '));
  return lines;
}
