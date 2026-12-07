// Sombreador y colores de cada lámina de leyenda (c0, c1, c2 en ese orden).
import type { LegendCode } from '../../../domain/legendModels';

import * as eclipse from './eclipse';
import * as fantasma from './fantasma';
import * as fuego from './fuego';
import * as hielo from './hielo';
import * as huracan from './huracan';
import * as rayo from './rayo';
import * as titan from './titan';
import * as veneno from './veneno';

export type LegendShader = { sksl: string; colors: readonly string[] };

const pick = (m: { SKSL: string; COLORS: readonly string[] }): LegendShader => ({ sksl: m.SKSL, colors: m.COLORS });

export const LEGEND_SHADERS: Record<LegendCode, LegendShader> = {
  LEYENDA_FUEGO: pick(fuego),
  LEYENDA_HIELO: pick(hielo),
  LEYENDA_RAYO: pick(rayo),
  LEYENDA_TITAN: pick(titan),
  LEYENDA_HURACAN: pick(huracan),
  LEYENDA_VENENO: pick(veneno),
  LEYENDA_FANTASMA: pick(fantasma),
  LEYENDA_ECLIPSE: pick(eclipse),
};
