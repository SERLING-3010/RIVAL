// Oro brillante: oro pulido con marco blanco. Un tornasol de arcoíris corre por la carta cada 3,5 s
// (suave, sin facetas ni líneas), purpurina dorada que titila, estrellas blancas y un marco blanco que
// brilla cuando pasa la luz.
import { tierShader } from './common';

export const COLORS = ['#FFF3C4', '#C99A35', '#FFFFFF'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float t = cssT(xy, 135.0) + 0.03 * sin(uv.y * 5.0 + time * 0.7);
  float3 col = gold(clamp(t, 0.0, 1.0));
  float s = uv.x * 0.8 + uv.y * 0.6 - time / 3.5;
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)));
  float holo = 0.5 + 0.5 * sin(s * TAU * 0.5 + fbm(uv * 3.0) * 2.0);
  col = mix(col, col * 0.75 + rainbow * 0.35, holo * 0.22);
  col += float3(1.0, 0.92, 0.6) * sparkle(xy, 9.0, 0.18, 3.0) * 0.4;
  col += float3(1.0) * sparkle(xy + 11.0, 30.0, 0.3, 2.0);
  float k = fract(time / 3.5) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  float shine = exp(-band * band * 90.0);
  col += float3(1.0) * shine * 0.45;
  float d = tierRim(xy);
  col = mix(col, float3(1.0), (1.0 - smoothstep(2.5, 4.0, d)) * (0.85 + 0.15 * shine));
  col += float3(1.0) * exp(-d / 5.0) * 0.15;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
