// Corona: terciopelo negro con filigrana de oro grabada, marco dorado por el que corre la luz y la
// franja dorada cada 3,2 s.
import { tierShader } from './common';

export const COLORS = ['#050505', '#1A1A1A', '#D9B24E'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float3 col = mix(float3(c1.rgb), float3(c0.rgb), clamp(uv.y * 1.2, 0.0, 1.0));
  col += (noise(xy * 0.8) - 0.5) * 0.03;
  float2 cell = fract(xy / 34.0) - 0.5;
  float a = atan(cell.y, cell.x);
  float curl = abs(length(cell) - 0.28 - 0.06 * sin(a * 4.0 + 1.0));
  col += float3(c2.rgb) * (1.0 - smoothstep(0.0, 0.02, curl)) * 0.16;
  float d = tierRim(xy);
  float run = pow(0.5 + 0.5 * sin((xy.x + xy.y) * 0.03 - time * 2.4), 8.0);
  float3 gold = mix(float3(0.66, 0.48, 0.13), float3(1.0, 0.95, 0.77), 0.4 + 0.6 * run);
  col = mix(col, gold, 1.0 - smoothstep(5.0, 6.5, d));
  col += float3(c2.rgb) * exp(-max(d - 6.5, 0.0) / 5.0) * 0.18;
  float k = fract(time / 3.2) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(0.96, 0.87, 0.57) * exp(-band * band * 90.0) * 0.35;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
