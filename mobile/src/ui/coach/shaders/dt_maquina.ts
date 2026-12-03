// DT_MAQUINA: pizarrón con marco de madera; la pelota en tiza va de pase en pase hasta el gol.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#FCA5A5'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float t = fract(time / 3.0) * 3.0;
  float2 p0 = float2(118.0, 130.0);
  float2 p1 = float2(170.0, 108.0);
  float2 p2 = float2(124.0, 70.0);
  float2 p3 = float2(148.0, 36.0);
  float2 pos = t < 1.0 ? mix(p0, p1, t) : (t < 2.0 ? mix(p1, p2, t - 1.0) : mix(p2, p3, t - 2.0));
  col += A * chalk(p, ring(length(p - pos), 4.5, 1.0)) * 0.9;
  col += A * chalk(p, exp(-length(p - p3) / 10.0)) * smoothstep(2.8, 3.0, t) * 0.8;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
