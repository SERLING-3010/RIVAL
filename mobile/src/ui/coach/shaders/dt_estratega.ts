// DT_ESTRATEGA: pizarrón con marco de madera; el caballo salta en L de casilla en casilla.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#7DD3FC'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float step6 = floor(time / 0.7);
  float f = fract(time / 0.7);
  float2 a = float2(mod(step6 * 2.0, 4.0), mod(step6, 4.0));
  float2 b = float2(mod((step6 + 1.0) * 2.0, 4.0), mod(step6 + 1.0, 4.0));
  float2 pa = float2(115.0, 50.0) + a * float2(20.0, 26.0);
  float2 pb = float2(115.0, 50.0) + b * float2(20.0, 26.0);
  float2 corner = float2(pb.x, pa.y);
  float2 pos = f < 0.5 ? mix(pa, corner, f * 2.0) : mix(corner, pb, (f - 0.5) * 2.0);
  col += A * chalk(p, exp(-length(p - pos) / 4.0)) * 0.9;
  col += A * chalk(p, exp(-length(p - pb) / 7.0)) * f * 0.4;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
