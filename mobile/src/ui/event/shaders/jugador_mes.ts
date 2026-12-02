// Jugador del Mes: atardecer. El degradado naranja del lienzo con un sol que respira detrás del
// jugador, calor que ondula, chispas que suben y la franja de luz cada 3,4 s (el mes va grabado encima).
import { eventShader } from './common';

export const COLORS = ['#FF8A65', '#C2410C', '#7C2D12'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float t = cssT(xy, 160.0) + 0.02 * sin(uv.y * 9.0 + time * 1.2) * fbm(uv * 4.0 + time * 0.2);
  float3 col = t < 0.55 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.55) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.55) / 0.45);
  float sun = length((p - float2(176.0, 96.0)) / 1.0);
  float breathe = 0.85 + 0.15 * sin(time * TAU / 4.0);
  col += float3(1.0, 0.85, 0.55) * exp(-sun / (46.0 * breathe)) * 0.5;
  col += float3(1.0, 0.7, 0.4) * exp(-sun / 110.0) * 0.15;
  col += float3(1.0, 0.86, 0.6) * sparkle(xy + float2(0.0, time * 18.0), 22.0, 0.15, 2.0) * 0.6;
  col += float3(1.0, 0.9, 0.82) * sweepBand(uv, 3.4) * 0.45;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
