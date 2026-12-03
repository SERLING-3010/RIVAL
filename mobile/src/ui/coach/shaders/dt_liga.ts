// DT_LIGA: pizarrón con marco de madera; estrellas de tiza que caen en la vuelta olímpica.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#FDE68A'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float2 cp2 = p + float2(sin(time + p.y / 30.0) * 5.0, -time * 24.0);
  float2 cg = floor(cp2 / 18.0);
  float2 cq = rotate(fract(cp2 / 18.0) - 0.5, hash(cg) * TAU + time * 2.0);
  float star = exp(-abs(cq.x) * 30.0) * exp(-abs(cq.y) * 6.0) + exp(-abs(cq.y) * 30.0) * exp(-abs(cq.x) * 6.0);
  col += A * chalk(p, star * step(0.88, hash(cg + 5.0))) * 0.55;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
