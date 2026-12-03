// DT_RELOJ: pizarrón con marco de madera; la aguja del reloj suizo que no se atrasa.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#F9A8D4'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float2 q = p - float2(148.0, 90.0);
  float r = length(q);
  float ang = atan(q.x, -q.y);
  float hand = fract(ang / TAU - floor(time) / 12.0);
  col += A * chalk(p, exp(-min(hand, 1.0 - hand) * 120.0) * step(r, 38.0)) * 0.8;
  col += A * chalk(p, ring(r, 42.0, 1.2)) * 0.4;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
