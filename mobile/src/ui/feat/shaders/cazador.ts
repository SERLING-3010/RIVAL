// CAZADOR: familia Luz, neón sobre negro con el filo que late cada 1,4 s; un radar que barre y marca la presa.
import { featShader } from './common';

export const COLORS = ['#F59E0B', '#10151C', '#030406'] as const;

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
  float ang = atan(q.y, q.x);
  float sw = fract((ang - time * 2.0) / TAU);
  col += A * exp(-sw * 7.0) * smoothstep(75.0, 10.0, r) * 0.35;
  col += A * (ring(r, 25.0, 1.2) + ring(r, 50.0, 1.2) + ring(r, 75.0, 1.2)) * 0.12;
  float2 prey = float2(cos(1.1), sin(1.1)) * 44.0;
  float hitT = fract((1.1 - time * 2.0) / TAU);
  col += float3(1.0) * dot2(q, prey, 4.0) * exp(-hitT * 5.0);
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
