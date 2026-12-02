// INVICTO: familia Lámina, color con bandas y un tornasol que corre; una luz que recorre el infinito sin parar.
import { featShader } from './common';

export const COLORS = ['#FF9A3C', '#F05A28', '#C2185B'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(1.000, 0.706, 0.635), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(1.000, 0.604, 0.235);
  col = mix(col, float3(0.941, 0.353, 0.157), smoothstep(0.000, 0.500, t));
  col = mix(col, float3(0.761, 0.094, 0.357), smoothstep(0.500, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.357, 0.055, 0.118), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(1.000, 0.706, 0.635), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  for (int j = 0; j < 14; j++) {
    float a = (time - float(j) * 0.05) * 1.8;
    float s = sin(a);
    float2 o = float2(cos(a), s * cos(a)) / (1.0 + s * s) * float2(58.0, 70.0);
    col += A * dot2(q, o, j == 0 ? 4.5 : 3.0) * (1.0 - float(j) / 14.0) * (j == 0 ? 1.0 : 0.35);
  }
  col = featFrame(col, p, xy, float3(0.357, 0.055, 0.118), float3(0.357, 0.055, 0.118), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
