// ARQUERO_GOLEADOR: familia Metal, metal cepillado con su brillo cada 4 s; estrellas que titilan y un destello que gira.
import { featShader } from './common';

export const COLORS = ['#FFFFFF', '#E6E1D6', '#B9B2A2'] as const;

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
  col += A * sparkle(p * 1.6, 26.0, 0.3, 2.4) * 0.9;
  float2 rq = rotate(q, time * 0.8);
  col += float3(1.0) * (exp(-abs(rq.x) * 0.5) * exp(-abs(rq.y) * 0.08) + exp(-abs(rq.y) * 0.5) * exp(-abs(rq.x) * 0.08)) * 0.25 * smoothstep(70.0, 0.0, r);
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
