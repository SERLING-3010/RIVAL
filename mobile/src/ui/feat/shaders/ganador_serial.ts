// GANADOR_SERIAL: familia Lámina, color con bandas y un tornasol que corre; estrellas que titilan y un destello que gira.
import { featShader } from './common';

export const COLORS = ['#38BDF8', '#1D4ED8', '#172554'] as const;

export const SKSL = featShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = fp(xy);
  float2 C = float2(135.0, 74.0);
  float2 q = p - C;
  float r = length(q);
  float3 A = mix(float3(0.490, 0.827, 0.988), float3(1.0), 0.5);
  float t = clamp(diag(p) + 0.03 * sin(p.y / 25.0 + time * 0.6), 0.0, 1.0);
  float3 col = float3(0.220, 0.741, 0.973);
  col = mix(col, float3(0.114, 0.306, 0.847), smoothstep(0.000, 0.500, t));
  col = mix(col, float3(0.090, 0.145, 0.329), smoothstep(0.500, 1.000, t));
  float s = uv.x * 0.6 + uv.y * 0.8 - time * 0.15;
  col = mix(col, col * 0.9 + (0.5 + 0.5 * cos(TAU * (s + float3(0.0, 0.33, 0.67)))) * 0.1, 0.6);
  col = mix(col, float3(0.043, 0.102, 0.251), 0.85 * (1.0 - smoothstep(-0.5, 0.5, (p.x / 70.0 + p.y / 60.0 - 1.0) * 60.0)));
  col = mix(col, float3(0.490, 0.827, 0.988), 0.6 * (1.0 - smoothstep(-0.5, 0.5, p.y - p.x + 88.5)));
  col += A * sparkle(p * 1.6, 26.0, 0.3, 2.4) * 0.9;
  float2 rq = rotate(q, time * 0.8);
  col += float3(1.0) * (exp(-abs(rq.x) * 0.5) * exp(-abs(rq.y) * 0.08) + exp(-abs(rq.y) * 0.5) * exp(-abs(rq.x) * 0.08)) * 0.25 * smoothstep(70.0, 0.0, r);
  col = featFrame(col, p, xy, float3(0.043, 0.102, 0.251), float3(0.043, 0.102, 0.251), 0.0);
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
