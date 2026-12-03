// DT · Oro Brillante: pizarrón con marco de metal que brilla cada 4 s; la jugada se dibuja en tiza y se borra.
import { coachShader } from './common';

export const COLORS = ['#FFF3C4', '#C99A35', '#FFF3C4'] as const;

export const SKSL = coachShader(`
half4 main(float2 xy) {
  float2 p = cp(xy);
  float3 A = float3(c2.rgb);
  float3 col = board(p);
  for (int j = 0; j < 16; j++) {
    float s = fract(time / 2.6) - float(j) * 0.025;
    float vis = step(0.0, s);
    s = max(s, 0.0);
    float u = 1.0 - s;
    float2 b = u * u * u * float2(120.0, 120.0) + 3.0 * u * u * s * float2(135.0, 100.0) + 3.0 * u * s * s * float2(165.0, 110.0) + s * s * s * float2(172.0, 78.0);
    col += A * chalk(p, exp(-length(p - b) / 2.2)) * (1.0 - float(j) / 16.0) * vis * 0.8;
  }
  col = metalRim(col, p, xy);
  col = mix(col, col + float3(1.0) * sparkle(xy, 9.0, 0.25, 3.0), 0.8 * (1.0 - smoothstep(4.0, 5.2, rimDist(xy))));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
