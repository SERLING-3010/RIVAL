import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { LiveMatch } from '../src/domain/liveModels.ts';
import { clockAt, durationLabel, goalLabel, livePill } from '../src/domain/liveModels.ts';

const START = '2026-12-05T18:00:00+00:00';

function live(over: Partial<LiveMatch> = {}): LiveMatch {
  return {
    contract_id: 1, mode: 'HALVES_25', phase: 'FIRST_HALF', half_minutes: 25, first_half_start: START,
    first_half_end: null, second_half_start: null, ended_at: null, auto_ended: false, started_by_name: 'Sergio',
    host_score: 0, guest_score: 0, goals: [], can_control: true, can_score_for: [], eligible: {},
    first_seconds: null, second_seconds: null, total_seconds: null,
    server_now: '2026-12-05T18:27:10+00:00', ...over,
  };
}

test('el reloj marca lo mismo aunque el teléfono tenga otra hora', () => {
  const received = 1_000_000;
  const a = clockAt(live(), received + 60_000, received);
  const b = clockAt(live(), received + 60_000 + 90_000, received + 90_000);
  assert.equal(a.label, b.label);
  assert.equal(a.label, '25:00 +3:10');
});

test('descuento y periodo del primer tiempo', () => {
  const now = clockAt(live(), 5_000, 5_000);
  assert.deepEqual(now, { label: '25:00 +2:10', period: '1.er tiempo', overtime: true });
  const free = clockAt(live({ mode: 'FREE', half_minutes: null }), 5_000, 5_000);
  assert.deepEqual(free, { label: '27:10', period: '1.er tiempo', overtime: false });
});

test('segundo tiempo cuenta desde el minuto 25', () => {
  const second = live({ phase: 'SECOND_HALF', first_half_end: '2026-12-05T18:26:00+00:00',
    second_half_start: '2026-12-05T18:31:00+00:00', server_now: '2026-12-05T18:34:05+00:00' });
  assert.deepEqual(clockAt(second, 0, 0), { label: '28:05', period: '2.º tiempo', overtime: false });
});

test('etiquetas de gol y de duración', () => {
  assert.equal(goalLabel({ minute: 25, added: 2 }), "25+2'");
  assert.equal(goalLabel({ minute: 11, added: 0 }), "11'");
  assert.equal(durationLabel(null), '—');
  assert.equal(durationLabel(1560), '26 min');
});

test('la píldora del partido', () => {
  assert.equal(livePill(null, false), null);
  assert.deepEqual(livePill(null, true), { text: 'En vivo', tone: 'idle' });
  const running = livePill(live({ server_now: '2026-12-05T18:22:30+00:00' }), false);
  assert.equal(running?.tone, 'live');
  assert.equal(running?.text, "● En vivo 23'");
  assert.equal(livePill(live(), false)?.text, "● En vivo 25+'");
  assert.deepEqual(livePill(live({ phase: 'ENDED' }), false), { text: 'Terminado', tone: 'done' });
});
