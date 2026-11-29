// Cartas de evento y carta que se muestra (Sprint 36). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { EventCard } from '../src/domain/eventModels.ts';
import { EVENT_LOOK, eventStats, monthMark } from '../src/domain/eventModels.ts';

const card: EventCard = {
  id: 7,
  code: 'JUGADOR_MES',
  label: 'Noviembre 2026',
  city: 'Barranquilla',
  media: 62,
  attributes: ['SPD', 'FIN', 'PAS', 'CTL', 'TKL', 'STR'].map((code, i) => ({ code, value: 60 + i })),
  facts: { matches: 4, wins: 3, goals: 5, rating: 8.2 },
  earned_at: '2026-12-01T05:00:00Z',
};

test('las once cartas de evento tienen su diseño del lienzo', () => {
  assert.deepEqual(Object.keys(EVENT_LOOK).sort(), [
    'CAMINO_COPA',
    'DUELO',
    'DUPLA',
    'FIGURA_FECHA',
    'JUGADOR_MES',
    'LEYENDA',
    'MOMENTO',
    'ONCE_ANIO',
    'ONCE_TEMPORADA',
    'REVELACION',
    'ROMPE_RECORDS',
  ]);
  assert.ok(EVENT_LOOK.DUELO!.fx.includes('split') && !EVENT_LOOK.DUELO!.silhouette);
  assert.ok(EVENT_LOOK.FIGURA_FECHA!.fx.includes('beams'));
});

test('la carta usa la foto de cuando se ganó, en el orden de la carta', () => {
  assert.deepEqual(
    eventStats(card).map((s) => `${s.value} ${s.label}`),
    ['60 SPD', '63 CTL', '61 FIN', '64 TKL', '62 PAS', '65 STR'],
  );
  assert.equal(monthMark(card.label), 'NOV');
});
