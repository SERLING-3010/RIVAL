// CAMPEON_TOTAL: familia Lámina, color con bandas y un tornasol que corre; confeti que cae y rayos de gloria.
import { featShader } from './common';

export const COLORS = ['#FDE2E4', '#E0C3FC', '#BDE0FE'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(0.655, 0.545, 0.980), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(0.992, 0.886, 0.894);
  col = mix(col, float3(0.878, 0.765, 0.988), smoothstep(0.000, 0.333, t));
  col = mix(col, float3(0.741, 0.878, 0.996), smoothstep(0.333, 0.667, t));
  col = mix(col, float3(0.992, 0.957, 0.690), smoothstep(0.667, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.192, 0.180, 0.506), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(0.655, 0.545, 0.980), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  float2 lp = p - float2(100.0, -20.0);
  float rays = pow(0.5 + 0.5 * sin(atan(lp.y, lp.x) * 18.0 + time * 0.6), 4.0);
  col += A * rays * exp(-length(lp) / 140.0) * 0.18;
  float2 cp = p + float2(sin(time + p.y / 30.0) * 5.0, -time * 30.0);
  float2 cg = floor(cp / 16.0);
  float2 cq = rotate(fract(cp / 16.0) - 0.5, hash(cg) * TAU + time * 3.0) * float2(1.0, 3.0);
  float3 ctint = 0.6 + 0.4 * cos(TAU * (hash(cg + 2.0) + float3(0.0, 0.33, 0.67)));
  col += ctint * step(0.8, hash(cg + 5.0)) * exp(-dot(cq, cq) * 60.0) * 0.8;
  col = featFrame(col, p, xy, float3(0.192, 0.180, 0.506), float3(0.192, 0.180, 0.506), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
