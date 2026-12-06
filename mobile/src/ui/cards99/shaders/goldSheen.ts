// Oro del marco de las Cartas 99: el `sheen` de las Prodigio con oro fijo y sin `ignite`.
// Metal cepillado en tres tonos de oro; la banda de luz y un leve tornasol se desplazan con la
// inclinación (la luz «rebota») y un destello lento recorre el borde. Se pinta solo dentro del
// marco y los adornos.
import { COMMON } from '../../prodigy/shaders/common';
import { CARD99_UNIFORMS } from './uniforms';

export const GOLD_SHEEN_SKSL = `${CARD99_UNIFORMS}
${COMMON}
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float3 dark = float3(0.36, 0.22, 0.05);
  float3 gold = float3(0.85, 0.64, 0.25);
  float3 pale = float3(1.0, 0.93, 0.66);

  float s = dot(uv, float2(0.62, 0.78));
  float band = s - (0.55 + tilt.x * 0.9 - tilt.y * 0.7);
  float hi = exp(-band * band * 60.0);
  float b2 = band + 0.32;
  float hi2 = exp(-b2 * b2 * 120.0) * 0.5;
  float hue = fract(s * 1.6 + tilt.x * 0.7 + tilt.y * 0.5 + time * 0.04);
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (hue + float3(0.0, 0.33, 0.67)));

  // Oro con relieve: el tono ondula a lo largo del marco y el cepillado le da veta.
  float relief = 0.5 + 0.5 * sin(s * TAU * 3.0 + uv.x * 4.0);
  float brushed = 0.1 * (noise(float2(xy.x * 0.05, xy.y * 1.5)) - 0.5);
  float3 metal = mix(dark, gold, 0.35 + 0.65 * relief) + brushed;
  float3 col = metal + (pale * 0.85 + rainbow * 0.15) * (hi + hi2);

  float run = pow(max(0.0, sin(TAU * (s * 2.0 - time * 0.25))), 24.0);
  col += pale * run * 0.55;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
