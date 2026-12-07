// Prisma: luz por un prisma. Tornasol que corre cada 4 s, haces de arcoíris que salen del centro y
// giran despacio, marco blanco y destellos.
import { tierShader } from './common';

export const COLORS = ['#2BD46B', '#C77DFF', '#FFE27A'] as const;

export const SKSL = tierShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float s = dot(uv, float2(0.42, 0.91)) - time * 0.15;
  float3 holo = 0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)));
  float3 col = mix(holo, float3(1.0), 0.32);
  float2 d = xy - resolution * float2(0.5, 0.4);
  float a = atan(d.y, d.x) - time * 0.15;
  float beam = pow(0.5 + 0.5 * sin(a * 7.0), 10.0);
  float3 spec = 0.5 + 0.5 * cos(TAU * (a / TAU * 3.0 + float3(0.0, 0.33, 0.67)));
  col = mix(col, spec, beam * 0.35 * smoothstep(0.0, 60.0, length(d)));
  col += float3(1.0) * sparkle(xy, 22.0, 0.25, 2.6);
  col = mix(col, float3(1.0, 0.97, 0.88), 1.0 - smoothstep(3.5, 5.0, tierRim(xy)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
