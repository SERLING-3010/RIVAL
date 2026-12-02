// Fondos animados en la GPU de las cartas del DT (Pizarra): los cuatro niveles y las diez hazañas.
import type { TierShader } from '../tier/tierShaders';
import * as bronce from './shaders/bronce';
import * as dtCopa from './shaders/dt_copa';
import * as dtDoblete from './shaders/dt_doblete';
import * as dtEstratega from './shaders/dt_estratega';
import * as dtFormador from './shaders/dt_formador';
import * as dtInvicto from './shaders/dt_invicto';
import * as dtLider from './shaders/dt_lider';
import * as dtLiga from './shaders/dt_liga';
import * as dtMaquina from './shaders/dt_maquina';
import * as dtMuro from './shaders/dt_muro';
import * as dtReloj from './shaders/dt_reloj';
import * as oro from './shaders/oro';
import * as oroBrillante from './shaders/oro_brillante';
import * as plata from './shaders/plata';

const pick = (m: { SKSL: string; COLORS: readonly string[] }): TierShader => ({ sksl: m.SKSL, colors: m.COLORS });

export const COACH_SHADERS: Record<string, TierShader> = {
  BRONCE: pick(bronce),
  PLATA: pick(plata),
  ORO: pick(oro),
  ORO_BRILLANTE: pick(oroBrillante),
  DT_ESTRATEGA: pick(dtEstratega),
  DT_MURO: pick(dtMuro),
  DT_MAQUINA: pick(dtMaquina),
  DT_INVICTO: pick(dtInvicto),
  DT_FORMADOR: pick(dtFormador),
  DT_LIDER: pick(dtLider),
  DT_RELOJ: pick(dtReloj),
  DT_LIGA: pick(dtLiga),
  DT_COPA: pick(dtCopa),
  DT_DOBLETE: pick(dtDoblete),
};
