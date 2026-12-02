// MANIATICO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; cinco ondas que salen una tras otra.
import { featShader } from './common';

export const COLORS = ['#22D3EE', '#10151C', '#030406'] as const;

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
  for (int k = 0; k < 5; k++) {
    float ph = fract(time / 2.5 + float(k) * 0.2);
    col += A * ring(r, ph * 95.0, 3.5) * (1.0 - ph) * 0.6;
  }
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
