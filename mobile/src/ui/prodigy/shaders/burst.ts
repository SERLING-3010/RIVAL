// Ráfaga de la revelación: túnel de luz con estelas radiales y un destello blanco.
// Depende solo de `progress` (0→1): con la ráfaga quieta no se redibuja nada. En 0 y en 1 es
// transparente. Devuelve color premultiplicado (cada canal ≤ alfa).
import { COMMON } from './common';

export const BURST_SKSL = `
uniform float progress;
uniform float2 resolution;
uniform half4 c1;
uniform half4 c2;
${COMMON}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y;
  float r = length(p) + 0.001;
  float a = atan(p.y, p.x);
  float sector = floor((a / TAU + 0.5) * 64.0);
  float h = hash(float2(sector, 3.0));
  float z = 0.2 / r + progress * 6.0 * (0.6 + h);
  float streak = smoothstep(0.75, 1.0, fract(z * 0.5 + h)) * smoothstep(0.0, 0.3, r);
  float env = sin(3.14159 * progress);
  float fl = (progress - 0.75) * 9.0;
  float flash = exp(-fl * fl) * step(0.001, progress) * step(progress, 0.999);
  float3 col = float3(c1.rgb) * streak * env * 1.5 + float3(c2.rgb) * exp(-r * 6.0) * env
    + float3(1.0) * flash * 0.8 * exp(-r * 1.5);
  col = clamp(col, 0.0, 1.0);
  float alpha = max(max(col.r, col.g), col.b);
  return half4(half3(col), half(alpha));
}
`;
