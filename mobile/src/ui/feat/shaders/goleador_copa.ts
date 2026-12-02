// GOLEADOR_COPA: familia Luz, neón sobre negro con el filo que late cada 1,4 s; confeti que cae y rayos de gloria.
import { featShader } from './common';

export const COLORS = ['#FACC15', '#10151C', '#030406'] as const;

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
  float2 lp = p - float2(100.0, -20.0);
  float rays = pow(0.5 + 0.5 * sin(atan(lp.y, lp.x) * 18.0 + time * 0.6), 4.0);
  col += A * rays * exp(-length(lp) / 140.0) * 0.18;
  float2 cp = p + float2(sin(time + p.y / 30.0) * 5.0, -time * 30.0);
  float2 cg = floor(cp / 16.0);
  float2 cq = rotate(fract(cp / 16.0) - 0.5, hash(cg) * TAU + time * 3.0) * float2(1.0, 3.0);
  float3 ctint = 0.6 + 0.4 * cos(TAU * (hash(cg + 2.0) + float3(0.0, 0.33, 0.67)));
  col += ctint * step(0.8, hash(cg + 5.0)) * exp(-dot(cq, cq) * 60.0) * 0.8;
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
