// Convierte las siluetas aprobadas (negro sobre blanco, 960×1280) en PNG con alfa para la app:
// 480×640, color #0A0703 y alfa = 255 − luminancia con punto blanco 250 (el fondo queda transparente). Uso: node scripts/cards99Images.mjs
import { mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Jimp = require('jimp-compact');

const SRC = new URL('../../docs/design/cartas99/siluetas/', import.meta.url);
const OUT = new URL('../assets/cartas99/', import.meta.url);
const path = (u) => u.pathname.replace(/^\/(\w:)/, '$1');
const INK = [0x0a, 0x07, 0x03];
const WHITE = 250; // punto blanco: los fondos de origen son 253-254, no 255

mkdirSync(OUT, { recursive: true });
for (const file of readdirSync(path(SRC)).filter((f) => f.endsWith('.png'))) {
  const img = await Jimp.read(path(new URL(file, SRC)));
  img.resize(480, 640);
  const { data } = img.bitmap;
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = INK[0];
    data[i + 1] = INK[1];
    data[i + 2] = INK[2];
    data[i + 3] = lum >= WHITE ? 0 : Math.round(((WHITE - lum) * 255) / WHITE);
  }
  const dest = path(new URL(file, OUT));
  await img.writeAsync(dest);
  console.log(`escrito ${dest}`);
}
