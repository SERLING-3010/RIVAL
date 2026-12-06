// Reduce las ilustraciones aprobadas a 600×800 JPG (calidad 85) para la app.
// Uso: node scripts/cards99Images.mjs
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Jimp = require('jimp-compact');

const NAMES = ['leon', 'cabra', 'androide', 'lobo', 'pulpo', 'tortuga'];
const SRC = new URL('../../docs/design/cartas99/ilustraciones/', import.meta.url);
const OUT = new URL('../assets/cartas99/', import.meta.url);

mkdirSync(OUT, { recursive: true });
for (const name of NAMES) {
  const img = await Jimp.read(new URL(`${name}.png`, SRC).pathname.replace(/^\/(\w:)/, '$1'));
  const dest = new URL(`${name}.jpg`, OUT).pathname.replace(/^\/(\w:)/, '$1');
  await img.resize(600, 800).quality(85).writeAsync(dest);
  console.log(`escrito ${dest}`);
}
