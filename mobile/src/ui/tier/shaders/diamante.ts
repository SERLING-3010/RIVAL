// Diamante: hielo brillante. Tonos hielo y celeste que se mezclan y giran despacio, un brillo suave
// en el centro, fuego de arcoíris en chispas, destellos blancos y la franja cada 2,8 s. Sin líneas.
import { tierShader } from './common';

export const COLORS = ['#5BB8E0', '#8FD8F5', '#FFFFFF'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 d = (xy - resolution * float2(0.5, 0.45)) / resolution.x;
  float ang = atan(d.y, d.x) + time * 0.12;
  float3 icy = float3(0.91, 0.98, 1.0);
  float soft = 0.5 + 0.5 * cos(ang * 3.0) * cos(ang * 2.0 + 1.3);
  float3 col = mix(float3(c1.rgb), icy, soft);
  col = mix(col, float3(c0.rgb), 0.15 * (0.5 + 0.5 * sin(ang * 5.0 + 0.7)));
  float rad = length(d);
  col += float3(1.0) * exp(-rad * 5.0) * (0.22 + 0.08 * sin(time * 1.5));
  float2 gp = xy / 30.0;
  float2 gi = floor(gp);
  float fire = step(0.8, hash(gi + 4.0)) * exp(-length(fract(gp) - 0.5) * 9.0);
  float3 rainbow = 0.5 + 0.5 * cos(TAU * (hash(gi) + time * 0.15 + float3(0.0, 0.33, 0.67)));
  col += rainbow * fire * (0.5 + 0.5 * sin(time * 3.0 + hash(gi) * 40.0)) * 0.5;
  col += float3(1.0) * sparkle(xy, 26.0, 0.25, 2.5);
  float k = fract(time / 2.8) * 2.2 - 0.6;
  float band = (uv.x * 0.7 + uv.y * 0.3) - k;
  col += float3(1.0, 1.0, 1.0) * exp(-band * band * 90.0) * 0.55;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
