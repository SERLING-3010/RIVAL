// REPERTORIO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; casillas que se encienden como un repertorio de jugadas.
import { featShader } from './common';

export const COLORS = ['#3B82F6', '#10151C', '#030406'] as const;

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
  float2 g = floor(p / 18.0);
  float2 fr = fract(p / 18.0) - 0.5;
  float tick = floor(time * 2.5);
  float on = step(0.86, hash(g + tick * 3.1)) * (1.0 - fract(time * 2.5));
  float tile = 1.0 - smoothstep(0.32, 0.42, max(abs(fr.x), abs(fr.y)));
  col += A * tile * (on * 0.45 + 0.03);
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
