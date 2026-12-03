// DT_MURO: pizarrón con marco de madera; una línea de X en tiza que se arma de a una.
import { coachShader } from './common';

export const COLORS = ['#7A5232', '#4A3020', '#A7F3D0'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  float n = floor(fract(time / 4.0) * 7.0);
  for (int k = 0; k < 5; k++) {
    float2 c = float2(116.0 + float(k) * 16.0, 128.0);
    float2 d = abs(p - c);
    float x = exp(-abs(d.x - d.y) / 1.2) * step(max(d.x, d.y), 5.0);
    col += A * chalk(p, x) * step(float(k), n - 1.0) * 0.8;
  }
  col = woodRim(col, p, xy);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
