// RACHA_FUEGO: familia Luz, neón sobre negro con el filo que late cada 1,4 s; una llama que sube y se retuerce.
import { featShader } from './common';

export const COLORS = ['#C084FC', '#10151C', '#030406'] as const;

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
  float n = fbm(float2(q.x / 18.0, q.y / 20.0 + time * 1.8));
  float2 f = (q - float2(0.0, 10.0)) / float2(40.0, 62.0);
  float body = 1.0 - smoothstep(0.2, 1.0, length(float2(f.x * (1.4 + f.y * 0.6), f.y + 0.2)) + (n - 0.5) * 0.7);
  col += A * body * 0.9 + float3(1.0, 0.95, 0.9) * pow(body, 3.0) * 0.4;
  col = featFrame(col, p, xy, A, A, 0.45 + 0.3 * sin(time * TAU / 1.4));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
