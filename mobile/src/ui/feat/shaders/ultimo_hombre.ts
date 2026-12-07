// ULTIMO_HOMBRE: familia Metal, metal cepillado con su brillo cada 4 s; la pelota que llega y rebota en el último hombre.
import { featShader } from './common';

export const COLORS = ['#A7F3D0', '#1F9D6A', '#0B4D33'] as const;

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
  float x = t < 0.5 ? mix(-110.0, -24.0, t * 2.0) : mix(-24.0, -110.0, (t - 0.5) * 2.0);
  float y = t < 0.5 ? mix(60.0, 0.0, t * 2.0) : mix(0.0, -60.0, (t - 0.5) * 2.0);
  col += float3(1.0) * dot2(q, float2(x, y), 4.0) * 0.9;
  col += A * ring(r, 40.0, 3.0) * (0.15 + 0.7 * exp(-abs(t - 0.5) * 20.0));
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
