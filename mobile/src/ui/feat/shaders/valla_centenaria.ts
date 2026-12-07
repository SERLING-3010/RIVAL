// VALLA_CENTENARIA: familia Metal, metal cepillado con su brillo cada 4 s; veinticinco luces que se encienden en ronda.
import { featShader } from './common';

export const COLORS = ['#F3CFA9', '#B07945', '#6E4424'] as const;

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
  float ang = fract(atan(q.x, -q.y) / TAU + 0.5);
  float slot = floor(ang * 25.0);
  float upto = floor(fract(time / 5.0) * 26.0);
  float2 c = float2(sin((slot + 0.5) / 25.0 * TAU - 3.14159), -cos((slot + 0.5) / 25.0 * TAU - 3.14159)) * 54.0;
  col += A * dot2(q, c, 2.5) * (slot < upto ? 0.9 : 0.15);
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
