// MURALLA: familia Metal, metal cepillado con su brillo cada 4 s; una muralla de placas que se levanta fila por fila.
import { featShader } from './common';

export const COLORS = ['#F7E3A1', '#C99A35', '#7A5A17'] as const;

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
  float row = floor(p.y / 16.0);
  float2 bp = float2(p.x / 34.0 + 0.5 * mod(row, 2.0), p.y / 16.0);
  float2 bf = fract(bp) - 0.5;
  float plate = 1.0 - smoothstep(0.38, 0.48, max(abs(bf.x), abs(bf.y) * 0.9));
  float rise = fract(time / 4.0) * 20.0;
  float lit = smoothstep(1.0, 0.0, abs((18.0 - row) - rise)) ;
  col *= 0.93 + 0.07 * plate;
  col += A * plate * lit * 0.25;
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
