// CABEZA_ORO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; un halo de luz que gira con destellos.
import { featShader } from './common';

export const COLORS = ['#E0F2FE', '#10151C', '#030406'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = float3(c0.rgb);
  float3 col = mix(float3(0.063, 0.082, 0.11), float3(0.012, 0.016, 0.024), diag(p));
  col += A * fbm(p / 40.0 + time * 0.05) * 0.05;
  float2 h = (q - float2(0.0, -34.0)) / float2(1.0, 0.35);
  float hr = length(h);
  col += A * ring(hr, 34.0, 3.0) * 0.5;
  float a = time * 1.5;
  for (int k = 0; k < 3; k++) {
    float b = a + float(k) * 2.094;
    col += float3(1.0) * dot2(q, float2(cos(b) * 34.0, -34.0 + sin(b) * 12.0), 2.5) * 0.9;
  }
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
