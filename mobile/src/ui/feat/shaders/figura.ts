// FIGURA: familia Lámina, color con bandas y un tornasol que corre; un halo de luz que gira con destellos.
import { featShader } from './common';

export const COLORS = ['#6EE7B7', '#10B981', '#065F46'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(0.820, 0.980, 0.898), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(0.431, 0.906, 0.718);
  col = mix(col, float3(0.063, 0.725, 0.506), smoothstep(0.000, 0.500, t));
  col = mix(col, float3(0.024, 0.373, 0.275), smoothstep(0.500, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.024, 0.306, 0.231), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(0.820, 0.980, 0.898), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  float2 h = (q - float2(0.0, -34.0)) / float2(1.0, 0.35);
  float hr = length(h);
  col += A * ring(hr, 34.0, 3.0) * 0.5;
  float a = time * 1.5;
  for (int k = 0; k < 3; k++) {
    float b = a + float(k) * 2.094;
    col += float3(1.0) * dot2(q, float2(cos(b) * 34.0, -34.0 + sin(b) * 12.0), 2.5) * 0.9;
  }
  col = featFrame(col, p, xy, float3(0.024, 0.306, 0.231), float3(0.024, 0.306, 0.231), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
