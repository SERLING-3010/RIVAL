// Fondos animados en la GPU de las cartas de evento (misma convención de uniformes que las de nivel).
// Las que no tienen sombreador se dibujan con su lámina SVG (TierBg + EventDetails).
import type { TierShader } from '../tier/tierShaders';
import * as caminoCopa from './shaders/camino_copa';
import * as duelo from './shaders/duelo';
import * as dupla from './shaders/dupla';
import * as figuraFecha from './shaders/figura_fecha';
import * as jugadorMes from './shaders/jugador_mes';
import * as leyenda from './shaders/leyenda';
import * as momento from './shaders/momento';
import * as onceAnio from './shaders/once_anio';
import * as onceTemporada from './shaders/once_temporada';
import * as revelacion from './shaders/revelacion';
import * as rompeRecords from './shaders/rompe_records';

const pick = (m: { SKSL: string; COLORS: readonly string[] }): TierShader => ({ sksl: m.SKSL, colors: m.COLORS });

export const EVENT_SHADERS: Record<string, TierShader> = {
  FIGURA_FECHA: pick(figuraFecha),
  JUGADOR_MES: pick(jugadorMes),
  ONCE_TEMPORADA: pick(onceTemporada),
  ONCE_ANIO: pick(onceAnio),
  DUELO: pick(duelo),
  CAMINO_COPA: pick(caminoCopa),
  MOMENTO: pick(momento),
  ROMPE_RECORDS: pick(rompeRecords),
  REVELACION: pick(revelacion),
  DUPLA: pick(dupla),
  LEYENDA: pick(leyenda),
};
