// Láminas de leyenda (app). Ejecutar: node --experimental-strip-types --test tests/legends.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEGEND_LOOK, legendProgress } from '../src/domain/legendModels.ts';
import type { Legend } from '../src/domain/legendModels.ts';
import { showcaseOptions } from '../src/domain/showcaseModels.ts';
import type { PlayerCard } from '../src/domain/managerModels.ts';

const goals = (done: number) =>
  Array.from({ length: 10 }, (_, i) => ({
    title: `Objetivo ${i + 1}`,
    live: false,
    current: i < done ? 1 : 0,
    target: 1,
    done: i < done,
  }));

const legend = (code: Legend['code'], done: number, earned: string | null): Legend => ({
  code,
  title: LEGEND_LOOK[code].title,
  earned_at: earned,
  goals: goals(done),
  eligible: done === 10,
});

const player = { card: { tier: 'BRONCE', specials: [], feats: [] }, events: [] } as unknown as PlayerCard;

test('legendProgress cuenta los objetivos hechos', () => {
  assert.deepEqual(legendProgress(legend('LEYENDA_FUEGO', 4, null)), { done: 4, total: 10 });
  assert.deepEqual(legendProgress(legend('LEYENDA_HIELO', 10, '2026-01-01')), { done: 10, total: 10 });
});

test('las ocho leyendas tienen su diseño', () => {
  assert.equal(Object.keys(LEGEND_LOOK).length, 8);
  assert.equal(LEGEND_LOOK.LEYENDA_TITAN.title, 'Titán');
});

test('showcaseOptions incluye la leyenda solo si está ganada', () => {
  const legends = [legend('LEYENDA_FUEGO', 10, '2026-01-01'), legend('LEYENDA_RAYO', 3, null)];
  const refs = showcaseOptions(player, legends).filter((o) => o.kind === 'LEGEND').map((o) => o.ref);
  assert.deepEqual(refs, ['LEYENDA_FUEGO']);
  assert.equal(showcaseOptions(player).some((o) => o.kind === 'LEGEND'), false);
});
