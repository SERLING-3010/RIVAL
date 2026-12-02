// PIERNA_MAESTRA: familia Luz, neón sobre negro con el filo que late cada 1,4 s; un remate que cruza la carta como cometa.
import { featShader } from './common';

export const COLORS = ['#A3E635', '#10151C', '#030406'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = float3(c0.rgb);
  float3 col = mix(float3(0.063, 0.082, 0.11), float3(0.012, 0.016, 0.024), diag(p));
  col += A * fbm(p / 40.0 + time * 0.05) * 0.05;
  float t = fract(time / 1.8);
  float2 head = float2(-20.0 + t * 240.0, 150.0 - t * 140.0);
  float2 dir = normalize(float2(240.0, -140.0));
  float2 d = p - head;
  float along = dot(d, dir);
  float across = abs(d.x * dir.y - d.y * dir.x);
  col += A * exp(-across / 3.0) * exp(along / 40.0) * step(along, 0.0) * 0.7;
  col += float3(1.0) * dot2(p, head, 4.0);
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
