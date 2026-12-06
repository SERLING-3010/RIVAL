// Convierte los SVG aprobados de las Cartas 99 (docs/design/cartas99, generados por build.py) en datos
// tipados para dibujarlos con Skia: src/ui/cards99/art/<nombre>.ts y su index.ts. Sin dependencias.
// Ejecutar desde mobile/:  node scripts/cards99Art.mjs
// Sigue las reglas del navegador: relleno negro por omisión, trazo de 1 si falta stroke-width, los grupos
// heredan estilo y las opacidades se multiplican; circle/ellipse/rect pasan a camino y transform a matriz.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '../../docs/design/cartas99');
const OUT = join(HERE, '../src/ui/cards99/art');
const HEADER = '// Generado por scripts/cards99Art.mjs desde docs/design/cartas99. No editar.';
const POSITIONS = { POR: 'GK', DEF: 'DEF', MED: 'MID', DEL: 'FWD' };
const INHERITED = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-dasharray', 'fill-rule'];
const IDENTITY = [1, 0, 0, 1, 0, 0];

const round = (n) => { const r = Math.round(n * 1e6) / 1e6; return Object.is(r, -0) ? 0 : r; };
const fmt = (n) => String(round(n));
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const fail = (file, what) => { throw new Error(`${file}: ${what}`); };
const must = (match, what, file) => (match ? match[1] : fail(file, `falta ${what}`));
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const own = (a) => Object.fromEntries(INHERITED.filter((k) => k in a).map((k) => [k, a[k]]));

const nums = (s) => s.trim().split(/[\s,]+/).map(Number);
const color = (v, file) => (v === undefined || v === 'none' ? null
  : /^#[0-9A-F]{6}$/i.test(v) ? v.toUpperCase() : fail(file, `color no admitido ${v}`));

// Producto de matrices SVG: primero se aplica n y luego m.
function mul(m, n) {
  const [[a, b, c, d, e, f], [A, B, C, D, E, F]] = [m, n];
  return [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f];
}

function transform(s, file) {
  let m = IDENTITY;
  for (const [, op, args] of s.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [x = 0, y, z] = nums(args);
    if (op === 'translate') m = mul(m, [1, 0, 0, 1, x, y ?? 0]);
    else if (op === 'scale') m = mul(m, [x, 0, 0, y ?? x, 0, 0]);
    else if (op === 'rotate') {
      const r = (x * Math.PI) / 180, cx = y ?? 0, cy = z ?? 0;
      const turn = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
      m = mul(mul(mul(m, [1, 0, 0, 1, cx, cy]), turn), [1, 0, 0, 1, -cx, -cy]);
    } else fail(file, `transform no admitido ${op}`);
  }
  return m;
}

function ellipse(cx, cy, rx, ry) {
  const arc = `A${fmt(rx)} ${fmt(ry)} 0 1 0`;
  return `M${fmt(cx - rx)} ${fmt(cy)} ${arc} ${fmt(cx + rx)} ${fmt(cy)} ${arc} ${fmt(cx - rx)} ${fmt(cy)} Z`;
}

function rect(a) {
  const [x, y, w, h] = [a.x, a.y, a.width, a.height].map((v) => Number(v ?? 0));
  const rx = Math.min(Number(a.rx ?? a.ry ?? 0), w / 2), ry = Math.min(Number(a.ry ?? a.rx ?? 0), h / 2);
  if (rx === 0 || ry === 0) return `M${fmt(x)} ${fmt(y)} H${fmt(x + w)} V${fmt(y + h)} H${fmt(x)} Z`;
  const arc = (ex, ey) => `A${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(ex)} ${fmt(ey)}`;
  return [`M${fmt(x + rx)} ${fmt(y)}`, `H${fmt(x + w - rx)}`, arc(x + w, y + ry), `V${fmt(y + h - ry)}`,
    arc(x + w - rx, y + h), `H${fmt(x + rx)}`, arc(x, y + h - ry), `V${fmt(y + ry)}`, arc(x + rx, y), 'Z'].join(' ');
}

function shapePath(tag, a) {
  const n = (k) => Number(a[k] ?? 0);
  if (tag === 'path') return a.d;
  if (tag === 'circle') return ellipse(n('cx'), n('cy'), n('r'), n('r'));
  if (tag === 'ellipse') return ellipse(n('cx'), n('cy'), n('rx'), n('ry'));
  return rect(a);
}

function layer(tag, a, ctx, file) {
  const s = { ...ctx.style, ...own(a) };
  const stroke = color(s.stroke, file);
  const m = a.transform ? mul(ctx.matrix, transform(a.transform, file)) : ctx.matrix;
  const identity = m.every((v, i) => round(v) === IDENTITY[i]);
  return {
    d: shapePath(tag, a),
    fill: 'fill' in s ? color(s.fill, file) : '#000000',
    stroke,
    strokeWidth: stroke ? Number(s['stroke-width'] ?? 1) : 0,
    opacity: round(ctx.opacity * Number(a.opacity ?? 1)),
    cap: s['stroke-linecap'] === 'round' ? 'round' : 'butt',
    dash: s['stroke-dasharray'] ? nums(s['stroke-dasharray']) : null,
    evenOdd: s['fill-rule'] === 'evenodd',
    matrix: identity ? null : m.map(round),
  };
}

// La silueta: lo que queda entre el rect del brillo y la placa inferior.
function silhouette(svg, file) {
  const glow = svg.match(/<rect[^>]*fill="url\(#[\w-]*-glow\)"[^>]*>(<\/rect>)?/);
  const end = svg.indexOf('<path d="M0 300 H280 V400 H0 Z"');
  if (!glow || end < 0) fail(file, 'no se encuentra la silueta');
  const stack = [{ style: {}, opacity: 1, matrix: IDENTITY }];
  const layers = [];
  for (const [, close, tag, body, selfClose] of svg.slice(glow.index + glow[0].length, end)
    .matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const ctx = stack[stack.length - 1];
    if (close) { if (tag === 'g') stack.pop(); continue; }
    const a = attrs(body);
    if (tag === 'g') {
      if (selfClose) continue;
      const matrix = a.transform ? mul(ctx.matrix, transform(a.transform, file)) : ctx.matrix;
      stack.push({ style: { ...ctx.style, ...own(a) }, opacity: ctx.opacity * Number(a.opacity ?? 1), matrix });
    } else if (['path', 'circle', 'ellipse', 'rect'].includes(tag)) {
      const l = layer(tag, a, ctx, file);
      if (l.fill !== null || l.stroke !== null) layers.push(l);
    } else fail(file, `elemento no admitido <${tag}>`);
  }
  return layers;
}

function card(file, svg) {
  const stops = (id) => [...must(svg.match(new RegExp(`id="[\\w-]*-${id}"[^>]*>(.*?)</\\w+Gradient>`)), id, file)
    .matchAll(/stop-color="([^"]*)"/g)].map((m) => color(m[1], file));
  const [top, bottom] = stops('bg');
  const v = nums(must(svg.match(/<feColorMatrix[^>]*values="([^"]*)"/), 'feColorMatrix', file));
  const freq = nums(must(svg.match(/baseFrequency="([^"]*)"/), 'baseFrequency', file));
  return {
    title: must(svg.match(/aria-label="Carta 99 ([^"]+)"/), 'aria-label', file),
    position: POSITIONS[must(svg.match(/>(POR|DEF|MED|DEL)<\/text>/), 'posición', file)],
    top, bottom, tint: [v[4], v[9], v[14]], freq: [freq[0], freq[1] ?? freq[0]],
    octaves: Number(must(svg.match(/numOctaves="([^"]*)"/), 'numOctaves', file)),
    seed: Number(must(svg.match(/seed="([^"]*)"/), 'seed', file)),
    glow: stops('glow')[0], layers: silhouette(svg, file),
  };
}

const lit = (v) => (typeof v === 'string' ? q(v) : JSON.stringify(v));
const obj = (o) => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${lit(v)}`).join(', ')} }`;

mkdirSync(OUT, { recursive: true });
const names = readdirSync(SRC).filter((f) => /^c99_\w+\.svg$/.test(f)).sort().map((f) => f.slice(4, -4));
for (const name of names) {
  const { layers, ...meta } = card(name, readFileSync(join(SRC, `c99_${name}.svg`), 'utf8'));
  const head = Object.entries({ code: `C99_${name.toUpperCase()}`, ...meta }).map(([k, v]) => `  ${k}: ${lit(v)},`);
  writeFileSync(join(OUT, `${name}.ts`), [HEADER, "import type { Card99Art } from '../artTypes.ts';", '',
    `export const ${name.toUpperCase()}: Card99Art = {`, ...head, '  layers: [',
    ...layers.map((l) => `    ${obj(l)},`), '  ],', '};', ''].join('\n'));
}
writeFileSync(join(OUT, 'index.ts'), [HEADER, "import type { Card99Art } from '../artTypes.ts';",
  ...names.map((n) => `import { ${n.toUpperCase()} } from './${n}.ts';`), '',
  'export const CARD99_ART: Record<string, Card99Art> = {',
  ...names.map((n) => `  C99_${n.toUpperCase()}: ${n.toUpperCase()},`), '};', '',
  'export const hasArt = (code: string): boolean => Object.prototype.hasOwnProperty.call(CARD99_ART, code);', ''].join('\n'));
console.log(`${names.length + 1} archivos en ${OUT}`);
