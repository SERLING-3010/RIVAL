// Fantasma: dos capas de niebla fbm que van y vienen en sentidos opuestos (8 s y 10 s)
// y una opacidad que baja hasta 0,22 y vuelve cada 7 s: la carta aparece y desaparece.
import { shader } from './noise';

export const COLORS = ['#120F26', '#8F8BC2', '#DCD8FF'] as const; // noche, bruma, espectro

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = float2(uv.x * resolution.x / resolution.y, uv.y);

  float fogA = fbm(p * 2.2 + float2(sin(time * TAU / 8.0) * 0.6, time * 0.05));
  float fogB = fbm(p * 3.4 + float2(-sin(time * TAU / 10.0) * 0.5 + 4.0, 2.0));
  float fog = fogA * 0.6 + fogB * 0.4;

  float3 col = mix(float3(c0.rgb), float3(c1.rgb) * 0.55, uv.y * 0.9);
  col = mix(col, float3(c2.rgb), smoothstep(0.38, 0.8, fog) * 0.65);

  // Opacidad: 1 → 0,22 → 1 con un coseno de 7 s (sin saltos al repetir).
  float alpha = 1.0 - 0.78 * (0.5 - 0.5 * cos(time * TAU / 7.0));
  return half4(half3(col * alpha), half(alpha));
}
`);
