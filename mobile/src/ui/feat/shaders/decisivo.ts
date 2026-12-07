// DECISIVO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; un rayo que cae de golpe.
import { featShader } from './common';

export const COLORS = ['#FB923C', '#10151C', '#030406'] as const;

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
  float k = floor(time * 7.0);
  float flash = step(0.82, hash(float2(k, 1.0)));
  float x = (fbm(float2(q.y / 18.0, k)) - 0.5) * 46.0;
  col += A * flash * exp(-abs(q.x - x) / 3.0) * step(abs(q.y), 80.0) * 0.8;
  col += A * flash * 0.08;
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
