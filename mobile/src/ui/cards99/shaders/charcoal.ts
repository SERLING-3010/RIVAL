// Fondo fijo de las Cartas 99: carboncillo oscuro y rasposo, sin animación.
// Gris carbón apenas teñido con c0, manchas de difuminado, trazos diagonales de barra de carbón,
// grano fino de papel y motas sueltas. Un poco más claro detrás de la figura para que la silueta
// negra se lea, y más oscuro hacia los bordes. Sin tiempo ni inclinación.
import { COMMON } from '../../prodigy/shaders/common';

export const CHARCOAL_SKSL = `
uniform float2 resolution;
uniform half4 c0;
${COMMON}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y;
  float3 coal = mix(float3(0.13, 0.125, 0.12), float3(c0.rgb), 0.3);

  // Difuminado: manchas grandes de carbón frotado con el dedo.
  float smudge = fbm(p * 3.2 + float2(4.1, 1.3));
  float3 col = coal * (0.7 + 0.6 * smudge);

  // Trazos de la barra: ruido estirado en diagonal, a franjas irregulares.
  float2 d = float2(dot(xy, float2(0.8, 0.6)), dot(xy, float2(-0.6, 0.8)));
  float stroke = noise(float2(d.x * 0.015, d.y * 0.22));
  float stroke2 = noise(float2(d.x * 0.03 + 7.0, d.y * 0.5));
  col *= 0.82 + 0.3 * stroke * stroke2;

  // Grano rasposo: el papel muerde el carbón (puntos claros) y quedan motas negras.
  float g = hash(floor(xy * 1.6));
  float g2 = hash(floor(xy * 0.7) + 31.0);
  col += (g - 0.5) * 0.11;
  col += smoothstep(0.9, 1.0, g2) * 0.08;
  col *= 1.0 - smoothstep(0.9, 1.0, hash(floor(xy * 0.9) + 77.0)) * 0.5;

  // Más claro detrás de la figura y más oscuro en los bordes.
  float r = length((p - float2(0.0, -0.08)) * float2(1.2, 1.0));
  col += float3(0.09, 0.088, 0.085) * exp(-r * r * 6.0);
  col *= 1.0 - 0.5 * smoothstep(0.3, 0.75, length(p * float2(1.3, 1.0)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
