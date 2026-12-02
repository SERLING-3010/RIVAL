// Definición de cada poder de la familia «Prodigios»: nombre, sombreador de fondo, campo de
// partículas y colores por lado del karma. Los datos del jugador (media, posición, nombre y
// estadísticas) llegan por props a la carta. Todas las capas compartidas se parametrizan con esto.
import type { KarmaSide, PowerKey } from '../../domain/prodigyModels';
import { karmaLook } from './palette';
import type { KarmaLook } from './palette';
import { BRASA_BG, BRASA_FX } from './shaders/brasa';
import { CENIZA_BG, CENIZA_FX } from './shaders/ceniza';
import { ESCARCHA_BG, ESCARCHA_FX } from './shaders/escarcha';
import { HOLOGRAMA_BG, HOLOGRAMA_FX } from './shaders/holograma';
import { HORMIGON_BG, HORMIGON_FX } from './shaders/hormigon';
import { NEON_BG, NEON_FX } from './shaders/neon';
import { SPARKS_SKSL } from './shaders/sparks';
import { STORM_SKSL } from './shaders/storm';

export type { PowerKey };

export type PowerDef = {
  key: PowerKey;
  name: string; // nombre visible (fichas y accesibilidad)
  title: string; // etiqueta del poder en la carta
  background: string; // SkSL del fondo (BG_UNIFORMS)
  particles: string; // SkSL de las partículas (FX_UNIFORMS), mezcla «screen»
  looks: Record<KarmaSide, KarmaLook>;
};

const looks = (hero: readonly [string, string, string, string], villain: readonly [string, string, string, string]) => ({
  HEROE: karmaLook('HEROE', ...hero),
  VILLANO: karmaLook('VILLANO', ...villain),
});

export const POWERS: Record<PowerKey, PowerDef> = {
  voltaje: {
    key: 'voltaje', name: 'Voltaje', title: 'VOLTAJE',
    background: STORM_SKSL, particles: SPARKS_SKSL,
    looks: looks(['#02081A', '#3FA9FF', '#E6F6FF', '#020A1F'], ['#1A0202', '#FF2A2A', '#FFD0D0', '#1F0202']),
  },
  escarcha: {
    key: 'escarcha', name: 'Escarcha', title: 'ESCARCHA',
    background: ESCARCHA_BG, particles: ESCARCHA_FX,
    looks: looks(['#03121F', '#9FE3FF', '#FFFFFF', '#041A2A'], ['#14030A', '#FF3B5C', '#FFD6DE', '#1A0208']),
  },
  brasa: {
    key: 'brasa', name: 'Brasa', title: 'BRASA',
    background: BRASA_BG, particles: BRASA_FX,
    looks: looks(['#140600', '#FFB020', '#FFF3C4', '#1F0800'], ['#0F0004', '#C8102E', '#FF8A5C', '#140006']),
  },
  ceniza: {
    key: 'ceniza', name: 'Ceniza', title: 'CENIZA',
    background: CENIZA_BG, particles: CENIZA_FX,
    looks: looks(['#1A1A1E', '#E8E8E8', '#FFD9A0', '#0F0F12'], ['#050505', '#2A2A2E', '#FF4A1A', '#000000']),
  },
  neon: {
    key: 'neon', name: 'Neón', title: 'NEÓN',
    background: NEON_BG, particles: NEON_FX,
    looks: looks(['#02101A', '#2BFFE0', '#B8FFF5', '#011016'], ['#14021A', '#FF2BD6', '#FFC2F2', '#12021A']),
  },
  hormigon: {
    key: 'hormigon', name: 'Hormigón', title: 'HORMIGÓN',
    background: HORMIGON_BG, particles: HORMIGON_FX,
    looks: looks(['#2A2620', '#E8C07A', '#B8AE9C', '#14110C'], ['#0A0C10', '#FF3030', '#4A4E56', '#050608']),
  },
  holograma: {
    key: 'holograma', name: 'Holograma', title: 'HOLOGRAMA',
    background: HOLOGRAMA_BG, particles: HOLOGRAMA_FX,
    looks: looks(['#021410', '#2BFFB0', '#7FD8FF', '#011410'], ['#160402', '#FF2A1A', '#FFD23A', '#1A0402']),
  },
};

/** Orden de los poderes (el de los desafíos 1 a 7). */
export const POWER_ORDER: readonly PowerKey[] = ['voltaje', 'escarcha', 'brasa', 'ceniza', 'neon', 'hormigon', 'holograma'];
