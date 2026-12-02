// PUNTUAL: familia Lámina, color con bandas y un tornasol que corre; la aguja que da la vuelta y marca la hora.
import { featShader } from './common';

export const COLORS = ['#FDE68A', '#F59E0B', '#B45309'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(0.996, 0.953, 0.780), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(0.992, 0.902, 0.541);
  col = mix(col, float3(0.961, 0.620, 0.043), smoothstep(0.000, 0.500, t));
  col = mix(col, float3(0.706, 0.325, 0.035), smoothstep(0.500, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.471, 0.208, 0.059), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(0.996, 0.953, 0.780), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  float ang = atan(q.x, -q.y);
  float hand = fract((ang / TAU) - time / 4.0);
  col += A * exp(-hand * 30.0) * smoothstep(60.0, 5.0, r) * 0.5;
  float ticks = pow(0.5 + 0.5 * cos(ang * 12.0), 30.0);
  col += A * ticks * ring(r, 54.0, 3.0) * 0.6;
  col = featFrame(col, p, xy, float3(0.471, 0.208, 0.059), float3(0.471, 0.208, 0.059), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
