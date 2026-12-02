// DT_INVICTO: pizarrón con marco de madera; el infinito trazado en tiza una y otra vez.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#C4B5FD'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  for (int j = 0; j < 14; j++) {
    float a = (time - float(j) * 0.05) * 1.6;
    float s = sin(a);
    float2 o = float2(148.0, 90.0) + float2(cos(a), s * cos(a)) / (1.0 + s * s) * float2(38.0, 50.0);
    col += A * chalk(p, exp(-length(p - o) / 3.0)) * (1.0 - float(j) / 14.0) * 0.8;
  }
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
