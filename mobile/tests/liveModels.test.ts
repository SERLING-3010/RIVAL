import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { LiveMatch } from '../src/domain/liveModels.ts';
import { goalRef, goalsByScorer, lineupSeed, suggestedScore } from '../src/domain/livePrefill.ts';
import {
  clockAt,
  defaultLiveMode,
  durationLabel,
  goalLabel,
  livePill,
} from '../src/domain/liveModels.ts';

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

test('modo por omisión según la modalidad', () => {
  assert.equal(defaultLiveMode('F5'), 'HALVES_25');
  assert.equal(defaultLiveMode('F7'), 'HALVES_25');
  assert.equal(defaultLiveMode('F11'), 'HALVES_45');
  assert.equal(defaultLiveMode('FUTSAL'), 'HALVES_45');
});

test('marcador y goles por jugador para prellenar el reporte y la planilla', () => {
  const goal = (id: number, team: number, scorer: number | null) => ({
    id, team_id: team, scorer_id: scorer, scorer_name: null, kind: null, period: 1, minute: 3, added: 0, can_remove: true,
  });
  const ended = live({ phase: 'ENDED', host_score: 2, guest_score: 1,
    goals: [goal(1, 10, 7), goal(2, 10, 7), goal(3, 20, null)] });
  assert.deepEqual(suggestedScore(ended), { host: 2, guest: 1 });
  assert.equal(suggestedScore(live()), undefined);
  assert.deepEqual(goalsByScorer(ended, 10), { 7: 2 });
  assert.deepEqual(goalsByScorer(ended, 20), {});
});

test('semilla de la planilla desde los goles en vivo', () => {
  assert.deepEqual(lineupSeed({ 7: 2, 9: 1 }), { played: [7, 9], goals: { 7: '2', 9: '1' } });
  assert.deepEqual(lineupSeed(undefined), { played: [], goals: {} });
});

test('modo libre: el segundo tiempo sigue la cuenta del primero', () => {
  const second = live({ mode: 'FREE', half_minutes: null, phase: 'SECOND_HALF',
    first_half_end: '2026-12-05T18:20:30+00:00', second_half_start: '2026-12-05T18:25:30+00:00',
    server_now: '2026-12-05T18:28:35+00:00' });
  assert.equal(clockAt(second, 0, 0).label, '23:05');
});

test('un gol reenviado tras un error usa la misma referencia', () => {
  const refs = new Map<string, string>();
  let n = 0;
  const make = () => `ref-${++n}`;
  const first = goalRef(refs, '10|7|-', make);
  assert.equal(goalRef(refs, '10|7|-', make), first);
  assert.notEqual(goalRef(refs, '20|-|-', make), first);
  refs.delete('10|7|-');
  assert.notEqual(goalRef(refs, '10|7|-', make), first);
});
