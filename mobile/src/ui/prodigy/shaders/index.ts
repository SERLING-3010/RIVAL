// Los cuatro sombreadores del prototipo Prodigio Voltaje, por nombre (las pruebas los compilan todos).
import { BURST_SKSL } from './burst';
import { SHEEN_SKSL } from './sheen';
import { SPARKS_SKSL } from './sparks';
import { STORM_SKSL } from './storm';

export const PRODIGY_SHADERS = {
  storm: STORM_SKSL,
  sparks: SPARKS_SKSL,
  sheen: SHEEN_SKSL,
  burst: BURST_SKSL,
} as const;

export type ProdigyShader = keyof typeof PRODIGY_SHADERS;
