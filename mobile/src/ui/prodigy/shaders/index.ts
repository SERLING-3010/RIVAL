// Sombreadores compartidos por todos los poderes (marco y ráfaga de la revelación). Los de fondo y
// partículas de cada poder viven en su definición (../powers); las pruebas los compilan todos.
import { BURST_SKSL } from './burst';
import { SHEEN_SKSL } from './sheen';

export const PRODIGY_SHADERS = {
  sheen: SHEEN_SKSL,
  burst: BURST_SKSL,
} as const;

export type ProdigyShader = keyof typeof PRODIGY_SHADERS;
