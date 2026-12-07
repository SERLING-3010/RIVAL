// Oro común: el degradado dorado del lienzo como oro pulido, con su marco de oro (un filo oscuro y un
// anillo claro). Brillo de pepitas que titila, un resplandor que respira y la franja cada 3,6 s.
import { tierShader } from './common';

export const COLORS = ['#FFF3C4', '#C99A35', '#A87A22'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float t = cssT(xy, 135.0) + 0.025 * sin(uv.x * 4.0 - time * 0.5);
  float3 col = gold(clamp(t, 0.0, 1.0));
  col *= 0.95 + 0.08 * fbm(uv * float2(6.0, 8.0) + time * 0.03);
  col += float3(1.0, 0.95, 0.75) * exp(-length((uv - float2(0.5, 0.42)) * float2(1.0, 1.3)) * 2.6) * (0.06 + 0.04 * sin(time * 1.4));
  col += float3(1.0, 0.97, 0.85) * sparkle(xy, 14.0, 0.12, 2.2) * 0.45;
  float d = tierRim(xy);
  col = mix(col, col * 0.62, 1.0 - smoothstep(2.0, 4.0, d));
  col += float3(1.0, 0.95, 0.77) * exp(-(d - 9.0) * (d - 9.0) / 6.0) * 0.35;
  float k = fract(time / 3.6) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0) * exp(-band * band * 90.0) * 0.5;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
