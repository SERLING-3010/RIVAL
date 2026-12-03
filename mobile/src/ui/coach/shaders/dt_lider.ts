// DT_LIDER: pizarrón con marco de madera; el brazalete de capitán que late en tiza.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#FDBA74'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float pulse = 0.6 + 0.4 * sin(time * TAU / 1.6);
  float r = length(p - float2(148.0, 90.0));
  col += A * chalk(p, ring(r, 24.0 + 3.0 * pulse, 1.6)) * pulse * 0.8;
  col += A * chalk(p, ring(r, 40.0, 1.2)) * 0.25;
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
