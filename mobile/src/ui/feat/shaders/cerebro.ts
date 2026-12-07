// CEREBRO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; sinapsis que se encienden en red.
import { featShader } from './common';

export const COLORS = ['#2DD4BF', '#10151C', '#030406'] as const;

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
  float3 fc = facet(p / 22.0);
  float on = pow(max(sin(time * 3.0 + hash(fc.xy) * 30.0), 0.0), 8.0);
  col += A * exp(-fc.z * 7.0) * on * 1.2 * smoothstep(120.0, 30.0, r);
  col += A * exp(-fc.z * 3.0) * 0.1 * smoothstep(130.0, 20.0, r);
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
