// MANOS_HIERRO: familia Metal, metal cepillado con su brillo cada 4 s; la atajada: un golpe que tiembla y suelta chispas.
import { featShader } from './common';

export const COLORS = ['#FBC4C4', '#C0182F', '#650A18'] as const;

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
  float t = fract(time / 1.6);
  col += A * ring(r, 20.0 + t * 80.0, 4.0) * (1.0 - t) * 0.7;
  col += float3(1.0) * dot2(q, float2(0.0), 8.0) * exp(-t * 8.0);
  col += A * sparkle(p * 3.0 + float2(time * 40.0, 0.0), 20.0, 0.2, 5.0) * exp(-r / 50.0);
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
