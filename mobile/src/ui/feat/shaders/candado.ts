// CANDADO: familia Metal, metal cepillado con su brillo cada 4 s; eslabones que se encienden uno tras otro.
import { featShader } from './common';

export const COLORS = ['#C7DDF7', '#5B86B8', '#22416A'] as const;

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
  for (int k = 0; k < 7; k++) {
    float2 c = float2(-70.0 + float(k) * 26.0, 120.0 - float(k) * 10.0);
    float2 e = (p - C - c) / float2(1.0, 0.6);
    float on = exp(-fract(time / 2.1 - float(k) / 7.0) * 5.0);
    col += A * ring(length(e), 9.0, 1.6) * (0.15 + 0.6 * on);
  }
  col = featFrame(col, p, xy, float3(c2.rgb), float3(c2.rgb), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
