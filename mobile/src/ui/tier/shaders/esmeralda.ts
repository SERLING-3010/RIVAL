// Esmeralda: verde profundo con brillo que nace en el centro y se abre en ondas suaves (sin líneas),
// «jardín» de inclusiones que deriva, destellos verdes y la franja de luz cada 3 s.
import { tierShader } from './common';

export const COLORS = ['#05402A', '#0E8F5A', '#46E0A0'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.34, 0.94)) + 0.5, 0.0, 1.0);
  float3 col = g < 0.45 ? mix(float3(c2.rgb), float3(c1.rgb), g / 0.45) : mix(float3(c1.rgb), float3(c0.rgb), (g - 0.45) / 0.55);
  float2 q = (uv - float2(0.5, 0.45)) / float2(0.5, 0.55);
  float box = pow(pow(abs(q.x), 4.0) + pow(abs(q.y), 4.0), 0.25);
  float glow = 0.5 + 0.5 * sin(box * 9.0 - time * 1.6);
  col += float3(c2.rgb) * glow * glow * (1.0 - smoothstep(0.2, 1.0, box)) * 0.16;
  col += float3(0.7, 1.0, 0.85) * exp(-box * 3.5) * (0.12 + 0.06 * sin(time * 1.3));
  float garden = fbm(uv * float2(5.0, 7.0) + float2(time * 0.04, time * 0.02));
  col *= 0.88 + 0.22 * smoothstep(0.35, 0.75, garden);
  col += float3(0.8, 1.0, 0.9) * sparkle(xy, 24.0, 0.18, 2.0);
  float k = fract(time / 3.0) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(0.78, 1.0, 0.88) * exp(-band * band * 90.0) * 0.5;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
