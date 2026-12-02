// Prodigios (app). Ejecutar: node --experimental-strip-types --test tests/prodigies.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PRODIGY_POWER, prodigyProgress } from '../src/domain/prodigyModels.ts';
import type { Karma, Prodigy, ProdigyPage } from '../src/domain/prodigyModels.ts';
import { showcaseOptions } from '../src/domain/showcaseModels.ts';
import type { PlayerCard } from '../src/domain/managerModels.ts';

const prodigy = (code: Prodigy['code'], done: number, earned: string | null): Prodigy => ({
  code,
  title: `Título ${code}`,
  min_media: 95,
  earned_at: earned,
  goals: Array.from({ length: 5 }, (_, i) => ({
    title: `Objetivo ${i + 1}`,
    live: false,
    current: i < done ? 1 : 0,
    target: 1,
    done: i < done,
  })),
});

const player = { card: { tier: 'BRONCE', specials: [], feats: [] }, events: [] } as unknown as PlayerCard;

test('prodigyProgress cuenta los objetivos hechos sobre el total real', () => {
  assert.deepEqual(prodigyProgress(prodigy('PRODIGIO_VOLTAJE', 2, null)), { done: 2, total: 5 });
});

test('PRODIGY_POWER cubre los siete códigos', () => {
  assert.deepEqual(Object.keys(PRODIGY_POWER).sort(), [
    'PRODIGIO_BRASA', 'PRODIGIO_CENIZA', 'PRODIGIO_ESCARCHA', 'PRODIGIO_HOLOGRAMA',
    'PRODIGIO_HORMIGON', 'PRODIGIO_NEON', 'PRODIGIO_VOLTAJE',
  ]);
  assert.equal(PRODIGY_POWER.PRODIGIO_NEON, 'neon');
  assert.equal(new Set(Object.values(PRODIGY_POWER)).size, 7);
});

test('showcaseOptions incluye el prodigio solo si está ganado', () => {
  const list = [prodigy('PRODIGIO_BRASA', 5, '2026-01-01'), prodigy('PRODIGIO_NEON', 1, null)];
  const opts = showcaseOptions(player, [], list).filter((o) => o.kind === 'PRODIGY');
  assert.deepEqual(opts.map((o) => o.ref), ['PRODIGIO_BRASA']);
  assert.equal(opts[0]?.showcase.kind, 'PRODIGY');
  assert.equal(showcaseOptions(player).some((o) => o.kind === 'PRODIGY'), false);
  assert.equal(opts[0]?.showcase.karma, 'HEROE');
  const villain = showcaseOptions(player, [], list, 'VILLANO').find((o) => o.kind === 'PRODIGY');
  assert.equal(villain?.showcase.karma, 'VILLANO');
});

test('la página de prodigios trae karma con lado', () => {
  const karma: Karma = { hero: 3, villain: 5, side: 'VILLANO' };
  const page: ProdigyPage = { karma, cards: [] };
  assert.equal(page.karma.side, 'VILLANO');
});
