// DEFENSA_TEMPORADA: familia Metal, metal cepillado con su brillo cada 4 s; los días de la temporada que se tachan de luz.
import { featShader } from './common';

export const COLORS = ['#FFFFFF', '#D9DEE4', '#8D96A0'] as const;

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
  float2 g = floor((p - float2(65.0, 48.0)) / float2(20.0, 12.0));
  float2 fr = fract((p - float2(65.0, 48.0)) / float2(20.0, 12.0)) - 0.5;
  float inside = step(0.0, g.x) * step(g.x, 6.0) * step(0.0, g.y) * step(g.y, 3.0);
  float idx = g.y * 7.0 + g.x;
  float upto = floor(fract(time / 6.0) * 29.0);
  float cell = 1.0 - smoothstep(0.3, 0.42, max(abs(fr.x), abs(fr.y)));
  col += A * cell * inside * (idx < upto ? 0.22 : 0.05) + A * cell * inside * step(abs(idx - upto + 0.5), 0.6) * 0.5;

  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
