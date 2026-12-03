// Copia los textos legales de la app (fuente única) a backend/app/config/legal.json, para que el servidor
// los publique como páginas web (Google Play pide la política de privacidad en una dirección pública).
// Ejecutar desde mobile/:  node --experimental-strip-types scripts/legalJson.ts
// tests/legalJson.test.ts falla si el archivo quedó desactualizado.

import { writeFileSync } from 'node:fs';

import { PRIVACY } from '../src/domain/legalPrivacy.ts';
import { TERMS, TERMS_VERSION } from '../src/domain/legalTerms.ts';

export const LEGAL_JSON_PATH = new URL('../../backend/app/config/legal.json', import.meta.url);

export function legalJson(): string {
  return `${JSON.stringify({ version: TERMS_VERSION, privacy: PRIVACY, terms: TERMS }, null, 2)}\n`;
}

if (process.argv[1]?.endsWith('legalJson.ts')) {
  writeFileSync(LEGAL_JSON_PATH, legalJson(), 'utf-8');
  console.log('backend/app/config/legal.json actualizado');
}
