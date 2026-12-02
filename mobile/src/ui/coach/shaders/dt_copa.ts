// DT_COPA: pizarrón con marco de madera; una corona de puntos de tiza que gira.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#FCD34D'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  for (int k = 0; k < 7; k++) {
    float a = time * 0.9 + float(k) * 0.8976;
    float2 o = float2(148.0, 80.0) + float2(cos(a) * 34.0, sin(a) * 12.0);
    col += A * chalk(p, exp(-length(p - o) / 3.0)) * (0.5 + 0.5 * sin(a)) * 0.9;
  }
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
