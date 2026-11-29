// Crea tu ficha y refuerzos (Sprint 32). Ejecutar: node --experimental-strip-types --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildCardProfile } from '../src/domain/cardProfileModels.ts';
import { invitedIds, openGuests } from '../src/domain/guestModels.ts';
import type { Guest } from '../src/domain/guestModels.ts';

test('el jugador necesita posición y pie; el apodo es opcional', () => {
  assert.deepEqual(buildCardProfile(['PLAYER'], {}), { error: 'Elige tu posición.' });
  assert.deepEqual(buildCardProfile(['PLAYER'], { position: 'DEL' }), { error: 'Elige tu pie hábil.' });
  assert.deepEqual(buildCardProfile(['PLAYER'], { position: 'DEL', foot: 'LEFT', nickname: ' Toro ' }), {
    payload: { position: 'DEL', foot: 'LEFT', nickname: 'Toro', name_choice: 'FULL' },
  });
  assert.deepEqual(buildCardProfile(['PLAYER'], { position: 'DEL', foot: 'LEFT', nickname: '9' }), {
    error: 'El apodo tiene de 2 a 16 letras.',
  });
});

test('el DT necesita formación y estilo; con los dos roles, todo', () => {
  assert.deepEqual(buildCardProfile(['COACH'], { formation: '2-3-1' }), {
    error: 'Elige tu estilo de juego.',
  });
  assert.deepEqual(
    buildCardProfile(['PLAYER', 'COACH'], {
      position: 'MED',
      foot: 'BOTH',
      formation: '4-4-2',
      style: 'COUNTER',
    }),
    {
      payload: {
        position: 'MED',
        foot: 'BOTH',
        nickname: undefined,
        name_choice: 'FULL',
        formation: '4-4-2',
        style: 'COUNTER',
      },
    },
  );
});

test('los refuerzos abiertos no se pueden volver a invitar', () => {
  const g = (id: number, user_id: number, status: Guest['status']): Guest => ({
    id,
    contract_id: 1,
    team: 'Águilas',
    user_id,
    player_name: 'X',
    status,
    kickoff_at: '2026-12-01T20:00:00Z',
  });
  const list = [g(1, 7, 'INVITED'), g(2, 8, 'DECLINED'), g(3, 9, 'ACTIVE')];
  assert.equal(openGuests(list).length, 2);
  assert.deepEqual([...invitedIds(list)].sort(), [7, 9]);
});

test('el apodo en la carta pide escribir el apodo; editar parte de lo guardado (Sprint 35)', async () => {
  const { profileFromUser } = await import('../src/domain/cardProfileModels.ts');
  assert.deepEqual(buildCardProfile(['PLAYER'], { position: 'DEL', foot: 'LEFT', name_choice: 'NICKNAME' }), {
    error: 'Escribe tu apodo para mostrarlo en la carta.',
  });
  assert.deepEqual(
    profileFromUser({
      position: 'Delantero',
      preferred_foot: 'LEFT',
      card_nickname: 'Toro',
      card_name_choice: 'NICKNAME',
    }),
    {
      position: 'DEL',
      foot: 'LEFT',
      nickname: 'Toro',
      name_choice: 'NICKNAME',
      formation: undefined,
      style: undefined,
    },
  );
});
