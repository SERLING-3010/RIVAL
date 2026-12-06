// Marco dorado de las Cartas 99 (viewBox 280×400): el escudo exterior, el mismo escudo 9 px
// hacia adentro y filigranas propias en las 4 esquinas y en la punta. El oro que lo pinta es
// GOLD_SHEEN_SKSL. Sin React: solo caminos SVG.
import { cardPath } from '../legend/cardPath';

export { GOLD_SHEEN_SKSL } from './shaders/goldSheen';

// Escudo interior: cada lado del de `cardPath` desplazado 9 hacia adentro. Los chaflanes
// (x - y = 230 en el exterior) bajan 9·√2; la punta y las curvas se recalculan sobre las rectas
// desplazadas. Calculado a mano y redondeado a centésimas.
const INNER = [
  'M43.73 19',
  'H236.27',
  'L261 43.73',
  'V300',
  'Q261 324.4 236 336.9',
  'L140 382.05',
  'L44 336.9',
  'Q19 324.4 19 300',
  'V43.73',
  'Z',
].join(' ');

const r2 = (n: number): number => Math.round(n * 100) / 100;

// Punto de 4 curvas que aproxima un círculo (en coordenadas locales del adorno).
const dot = (cx: number, cy: number, r: number): string => {
  const k = r * 0.5523;
  return [
    `M${cx} ${cy - r}`,
    `C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}`,
    `C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}`,
    `C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}`,
    `C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}`,
    'Z',
  ].join(' ');
};

// Mitad derecha de la filigrana: x hacia el costado, y hacia el centro de la carta desde el
// borde. Volutas que se enroscan hacia adentro, una hoja baja y una perla. Ocupa x 0..15, y 0..27.
const HALF = [
  'M2.5 5 C6 1 12 0 14 4 C15.4 7 12.5 9.5 10.5 7.5 C12 7.5 12.8 5.5 11.5 4.5 C9 3 6 5 3.7 7.4 Z',
  'M2 10 C6 10 10 13 11.5 18 C7.5 17 3.5 14.5 2 10 Z',
  dot(7, 21.5, 1.4),
].join(' ');

const mirror = (d: string): string =>
  d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_m, x: string, y: string) => `${-Number(x)} ${y}`);

// Centro del adorno: rombo y espiga sobre el eje de simetría.
const AXIS = 'M0 1 L3.5 7 L0 13 L-3.5 7 Z M0 13.5 L1.6 19 L0 26 L-1.6 19 Z';

const ORNAMENT = `${AXIS} ${HALF} ${mirror(HALF)}`;

type Anchor = { x: number; y: number; ux: number; uy: number };

// Ancla sobre la mitad de la banda del marco y dirección hacia el centro de la carta.
const S = Math.SQRT1_2;
const ANCHORS: Anchor[] = [
  { x: 28.2, y: 28.2, ux: S, uy: S }, // chaflán superior izquierdo
  { x: 251.8, y: 28.2, ux: -S, uy: S }, // chaflán superior derecho
  { x: 21.4, y: 323.8, ux: 0.832, uy: -0.555 }, // curva inferior izquierda
  { x: 258.6, y: 323.8, ux: -0.832, uy: -0.555 }, // curva inferior derecha
  { x: 140, y: 387, ux: 0, uy: -1 }, // punta
];

const place = (d: string, a: Anchor): string =>
  d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_m, xs: string, ys: string) => {
    const lx = Number(xs);
    const ly = Number(ys);
    // Eje local x perpendicular a la dirección hacia adentro.
    const gx = a.x + lx * a.uy + ly * a.ux;
    const gy = a.y - lx * a.ux + ly * a.uy;
    return `${r2(gx)} ${r2(gy)}`;
  });

export const framePaths = (): { outer: string; inner: string; ornaments: string } => ({
  outer: cardPath(280, 400),
  inner: INNER,
  ornaments: ANCHORS.map((a) => place(ORNAMENT, a)).join(' '),
});
