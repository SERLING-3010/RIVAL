// GUARDIAN_COPA: familia Metal, metal cepillado con su brillo cada 4 s; confeti que cae y rayos de gloria.
import { featShader } from './common';

export const COLORS = ['#9CA3AF', '#3F454D', '#1F2329'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(c0.rgb), float3(1.0), 0.45);
  float3 col = metalRamp(clamp(diag(p) + 0.02 * sin(p.y / 20.0 + time * 0.5), 0.0, 1.0));
  col *= 0.96 + 0.06 * fbm(float2(p.x / 80.0, p.y * 0.6));
  float k = fract(time / 4.0) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0) * exp(-band * band * 90.0) * 0.3;
  float2 lp = p - float2(100.0, -20.0);
  float rays = pow(0.5 + 0.5 * sin(atan(lp.y, lp.x) * 18.0 + time * 0.6), 4.0);
  col += A * rays * exp(-length(lp) / 140.0) * 0.18;
  float2 cp = p + float2(sin(time + p.y / 30.0) * 5.0, -time * 30.0);
  float2 cg = floor(cp / 16.0);
  float2 cq = rotate(fract(cp / 16.0) - 0.5, hash(cg) * TAU + time * 3.0) * float2(1.0, 3.0);
  float3 ctint = 0.6 + 0.4 * cos(TAU * (hash(cg + 2.0) + float3(0.0, 0.33, 0.67)));
  col += ctint * step(0.8, hash(cg + 5.0)) * exp(-dot(cq, cq) * 60.0) * 0.8;
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
