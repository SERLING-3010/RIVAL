// Alejandrita: la piedra que cambia de color. Una ola ondulada cruza la carta cada 7 s y la pasa del
// verde al púrpura y de vuelta, con luz en el frente del cambio; facetas que captan la luz.
import { tierShader } from './common';

export const COLORS = ['#064A33', '#0F7A55', '#3FD19A'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float g = clamp(dot(uv - 0.5, float2(0.34, 0.94)) + 0.5, 0.0, 1.0);
  float3 green = g < 0.6 ? mix(float3(c2.rgb), float3(c1.rgb), g / 0.6) : mix(float3(c1.rgb), float3(c0.rgb), (g - 0.6) / 0.4);
  float3 pa = float3(0.878, 0.478, 0.784);
  float3 pb = float3(0.557, 0.173, 0.541);
  float3 pc = float3(0.29, 0.055, 0.306);
  float3 purple = g < 0.6 ? mix(pa, pb, g / 0.6) : mix(pb, pc, (g - 0.6) / 0.4);
  float ph = 0.5 + 0.5 * sin(time * TAU / 7.0);
  float front = (uv.x * 0.5 + uv.y * 0.5) + 0.06 * sin(uv.y * 12.0 + time * 2.0) - (ph * 1.4 - 0.2);
  float3 col = mix(purple, green, smoothstep(-0.04, 0.04, front));
  col += float3(1.0, 0.95, 1.0) * exp(-front * front * 900.0) * 0.6;
  float3 f = facet(float2(uv.x * resolution.x / resolution.y, uv.y) * 4.5);
  col *= 0.85 + 0.15 * hash(f.xy + 2.0);
  col += float3(1.0) * lightOn(f.xy, spinLight(9.0), 5.0) * 0.18;
  float k = fract(time / 3.0) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 1.0, 1.0) * exp(-band * band * 90.0) * 0.4;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
