// DEFENSA_GOLEADOR: familia Metal, metal cepillado con su brillo cada 4 s; una pelota de luz que gira alrededor del emblema.
import { featShader } from './common';

export const COLORS = ['#E9D5FF', '#8B5CF6', '#3B1A7A'] as const;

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
  float a = time * 2.6;
  float2 o = float2(cos(a) * 52.0, sin(a) * 24.0);
  col += float3(1.0) * dot2(q, o, 4.5) * (0.6 + 0.4 * sin(a));
  col += A * ring(length(q / float2(1.0, 0.46)), 52.0, 2.0) * 0.2;
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
