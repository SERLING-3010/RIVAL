// INQUEBRANTABLE: familia Metal, metal cepillado con su brillo cada 4 s; golpes que rebotan en el escudo.
import { featShader } from './common';

export const COLORS = ['#F2C2A2', '#B8714A', '#6B3A20'] as const;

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
  float t = fract(time / 2.0);
  float2 hit = float2(-48.0, -10.0);
  float hr = length(q - hit);
  col += A * ring(hr, t * 60.0, 3.0) * (1.0 - t) * 0.6 * step(q.x, -30.0 + t * 20.0);
  col += A * ring(r, 52.0, 2.0) * (0.15 + 0.4 * exp(-t * 6.0));
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
