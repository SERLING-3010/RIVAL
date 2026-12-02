// DT_DOBLETE: pizarrón con marco de madera; dos copas: dos círculos de tiza que giran juntos.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#F6DE92'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  for (int k = 0; k < 2; k++) {
    for (int j = 0; j < 8; j++) {
      float a = (time - float(j) * 0.07) * 2.0 + float(k) * 3.14159;
      float2 o = float2(148.0, 90.0) + float2(cos(a) * 32.0, sin(a) * 22.0);
      col += A * chalk(p, exp(-length(p - o) / 3.0)) * (1.0 - float(j) / 8.0) * 0.8;
    }
  }
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
