// Marco dorado de las Cartas 99 (viewBox 280×400): el escudo exterior y el mismo escudo 9 px
// hacia adentro, sin adornos en las esquinas (el dueño los quitó). El oro que lo pinta es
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

export const framePaths = (): { outer: string; inner: string } => ({
  outer: cardPath(280, 400),
  inner: INNER,
});
