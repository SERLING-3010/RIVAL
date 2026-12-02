// PEAK: familia Luz, neón sobre negro con el filo que late cada 1,4 s; la cumbre de neón y una luz que la escala.
import { featShader } from './common';

export const COLORS = ['#FF3B3B', '#10151C', '#030406'] as const;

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
  float m = abs(q.y + 30.0 - 1.2 * abs(q.x));
  col += A * exp(-m / 2.5) * step(abs(q.x), 46.0) * 0.55;
  float t = fract(time / 2.2);
  float qx = -46.0 + 46.0 * t;
  col += float3(1.0) * dot2(q, float2(qx, -30.0 + 1.2 * abs(qx)), 4.0) * 0.9;
  col += A * dot2(q, float2(0.0, -30.0), 10.0) * smoothstep(0.8, 1.0, t) * 0.8;
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
