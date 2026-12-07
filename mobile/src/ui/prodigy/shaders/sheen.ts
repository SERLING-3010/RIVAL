// Capa del marco: metal cepillado con brillo holográfico. La banda de luz y el tono del
// arcoíris se desplazan con la inclinación (la luz «rebota»); un pulso eléctrico recorre el borde.
// Se pinta solo dentro del trazo del marco.
import { CARD_UNIFORMS, COMMON } from './common';

export const SHEEN_SKSL = `${CARD_UNIFORMS}
uniform half4 c1;
uniform half4 c2;
${COMMON}
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float s = dot(uv, float2(0.62, 0.78));
  float band = s - (0.55 + tilt.x * 0.9 - tilt.y * 0.7);
  float hi = exp(-band * band * 60.0);
  float b2 = band + 0.32;
  float hi2 = exp(-b2 * b2 * 120.0) * 0.5;
  float hue = fract(s * 1.6 + tilt.x * 0.7 + tilt.y * 0.5 + time * 0.04);
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (hue + float3(0.0, 0.33, 0.67)));
  float brushed = 0.08 * (noise(float2(xy.x * 0.05, xy.y * 1.5)) - 0.5);
  float3 metal = mix(float3(0.16, 0.17, 0.2), float3(c1.rgb) * 0.55, 0.45) + brushed;
  float3 col = metal + (float3(c2.rgb) * 0.9 + rainbow * 0.45) * (hi + hi2);
  float run = pow(max(0.0, sin(TAU * (s * 2.0 - time * 0.5))), 24.0);
  col += float3(c1.rgb) * run * 0.8 * ignite;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
