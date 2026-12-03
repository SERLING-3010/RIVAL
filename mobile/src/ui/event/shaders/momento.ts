// Momento: la grabación de la jugada. Gris de cámara con grano de película que corre, una banda de
// barrido que baja como en un monitor, viñeta y un punto rojo de grabación que late (el REC va encima).
import { eventShader } from './common';

export const COLORS = ['#3A3A3A', '#1A1A1A', '#FF4D4D'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), uv.y);
  float grain = hash(floor(p) + floor(time * 24.0) * 7.0);
  col += (grain - 0.5) * 0.06;
  float scan = 0.5 + 0.5 * sin(p.y * 1.6);
  col *= 0.97 + 0.03 * scan;
  float roll = fract(time / 3.0) * 420.0 - 40.0;
  col += float3(1.0) * exp(-abs(p.y - roll) / 14.0) * 0.06;
  col *= 1.0 - 0.45 * pow(length((uv - 0.5) * float2(1.0, 0.8)) * 1.3, 2.0);
  col += float3(c2.rgb) * exp(-length(p - float2(120.0, 120.0)) / 90.0) * 0.06 * (0.5 + 0.5 * sin(time * TAU / 1.2));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
