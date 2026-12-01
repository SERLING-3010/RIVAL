// Ningún smoothstep de las láminas usa bordes invertidos (edge0 > edge1 no está definido en todas las GPU).
import { describe, expect, it } from '@jest/globals';

import type { LegendCode } from '../src/domain/legendModels';
import { LEGEND_SHADERS } from '../src/ui/legend/shaders';

const CALL = /smoothstep\(([^,]+),\s*([^,]+),/g;

function reversed(edge0: string, edge1: string): boolean {
  const a = Number(edge0.trim());
  const b = Number(edge1.trim());
  if (!Number.isNaN(a) && !Number.isNaN(b)) return a > b;
  return edge1.trim() === '0.0' || edge1.trim().startsWith(`${edge0.trim()} -`);
}

describe('sombreadores de las láminas', () => {
  it.each(Object.keys(LEGEND_SHADERS) as LegendCode[])('%s no invierte los bordes de smoothstep', (code) => {
    const bad = [...LEGEND_SHADERS[code].sksl.matchAll(CALL)]
      .filter((m) => reversed(m[1] ?? '', m[2] ?? ''))
      .map((m) => m[0]);
    expect(bad).toEqual([]);
  });
});
