// Los textos legales que publica el servidor son los mismos de la app (Sprint 38).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { LEGAL_JSON_PATH, legalJson } from '../scripts/legalJson.ts';

test('backend/app/config/legal.json está al día con los textos de la app', () => {
  assert.equal(
    readFileSync(LEGAL_JSON_PATH, 'utf-8').replace(/\r\n/g, '\n'),
    legalJson(),
    'Corre: node --experimental-strip-types scripts/legalJson.ts',
  );
});
