// HIERRO: familia Lámina, color con bandas y un tornasol que corre; tornasol que corre y anillos que laten.
import { featShader } from './common';

export const COLORS = ['#7FF5D9', '#B7A6FF', '#FFB8DF'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(0.059, 0.463, 0.431), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(0.498, 0.961, 0.851);
  col = mix(col, float3(0.718, 0.651, 1.000), smoothstep(0.000, 0.500, t));
  col = mix(col, float3(1.000, 0.722, 0.875), smoothstep(0.500, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.118, 0.161, 0.231), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(0.059, 0.463, 0.431), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  float hs = uv.x * 0.8 + uv.y * 0.6 - time * 0.3;
  col += (0.5 + 0.5 * cos(TAU * (hs + float3(0.0, 0.33, 0.67)))) * 0.12;
  float ph = fract(time / 2.0);
  col += A * ring(r, ph * 80.0, 4.0) * (1.0 - ph) * 0.5;
  col = featFrame(col, p, xy, float3(0.118, 0.161, 0.231), float3(0.118, 0.161, 0.231), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
