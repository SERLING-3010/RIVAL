// DT_FORMADOR: pizarrón con marco de madera; un brote de tiza que crece desde abajo.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#BEF264'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float g = fract(time / 3.5);
  float h = g * 70.0;
  float2 q = p - float2(148.0, 140.0);
  float stem = exp(-abs(q.x - sin(q.y / 12.0) * 4.0) / 1.5) * step(-h, q.y) * step(q.y, 0.0);
  col += A * chalk(p, stem) * 0.7;
  float2 leaf = p - float2(148.0 + 10.0, 140.0 - h * 0.6);
  col += A * chalk(p, exp(-length(leaf / float2(1.0, 0.5)) / 4.0)) * g * 0.7;
  col += A * chalk(p, exp(-length(p - float2(148.0, 140.0 - h)) / 4.0)) * 0.6;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
