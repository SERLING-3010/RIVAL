// Leyenda del Barrio: foto vieja. Sepia de papel con grano y manchas de tiempo, rayos de luz que entran
// de lado, polvo que flota en la luz y el laurel marrón que brilla de hoja en hoja.
import { eventShader } from './common';

export const COLORS = ['#E8D3A6', '#C8A96E', '#8B6A3A'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float t = cssT(xy, 160.0);
  float3 col = t < 0.5 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.5) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.5) / 0.5);
  col *= 0.9 + 0.14 * fbm(p / 30.0);
  col *= 1.0 - 0.12 * smoothstep(0.6, 0.85, fbm(p / 70.0 + 4.0));
  col -= (hash(floor(p / 1.5)) - 0.5) * 0.06;
  float2 lp = p - float2(-40.0, -60.0);
  float rays = 0.5 + 0.5 * sin(atan(lp.y, lp.x) * 22.0 + time * 0.2);
  col += float3(1.0, 0.95, 0.8) * rays * rays * exp(-length(lp) / 260.0) * 0.12;
  float2 dp = p + float2(time * 4.0, sin(time * 0.5 + p.x / 30.0) * 5.0 - time * 3.0);
  col += float3(1.0, 0.97, 0.88) * sparkle(dp, 16.0, 0.12, 1.2) * 0.35;
  col = mix(col, float3(0.35, 0.24, 0.1), laurel(p, float2(110.0, 34.0), 1.15, time) * 0.5);
  col *= 1.0 - 0.3 * pow(length(uv - 0.5) * 1.3, 2.5);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
