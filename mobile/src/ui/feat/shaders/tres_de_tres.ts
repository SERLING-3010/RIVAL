// TRES_DE_TRES: familia Luz, neón sobre negro con el filo que late cada 1,4 s; tres luces que se encienden en fila y estallan juntas.
import { featShader } from './common';

export const COLORS = ['#F472B6', '#10151C', '#030406'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = float3(c0.rgb);
  float3 col = mix(float3(0.063, 0.082, 0.11), float3(0.012, 0.016, 0.024), diag(p));
  col += A * fbm(p / 40.0 + time * 0.05) * 0.05;
  float t = fract(time / 2.4) * 4.0;
  for (int k = 0; k < 3; k++) {
    float on = step(float(k), t) * (t < 3.0 ? 1.0 : 1.0 + 0.8 * (1.0 - fract(t)));
    col += A * dot2(q, float2(float(k - 1) * 30.0, 55.0), 6.0) * on * 0.8;
  }
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
