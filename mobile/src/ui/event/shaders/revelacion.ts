// Revelación: subir de golpe. Violeta, rosa y naranja que se mueven hacia arriba, una flecha de luz que
// sube y late, chevrones suaves que trepan detrás y chispas que suben.
import { eventShader } from './common';

export const COLORS = ['#7C3AED', '#DB2777', '#F97316'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float t = clamp(uv.y + 0.03 * sin(uv.x * 5.0 + time), 0.0, 1.0);
  float3 col = t < 0.5 ? mix(float3(c0.rgb), float3(c1.rgb), t / 0.5) : mix(float3(c1.rgb), float3(c2.rgb), (t - 0.5) / 0.5);
  col *= 0.92 + 0.12 * fbm(p / 50.0 + float2(0.0, time * 0.4));
  float2 a = p - float2(166.0, 0.0);
  float chev = fract((p.y + abs(a.x) * 0.9) / 46.0 + time * 0.5);
  col += float3(1.0, 0.95, 0.8) * smoothstep(0.0, 0.5, chev) * (1.0 - smoothstep(0.5, 0.75, chev)) * exp(-abs(a.x) / 50.0) * 0.12;
  float pulse = 0.6 + 0.4 * sin(time * TAU);
  float lift = sin(time * TAU) * 3.0;
  float2 b = p - float2(166.0, 54.0 + lift);
  float shaft = max(abs(b.x) - 3.5, max(-b.y + 10.0, b.y - 76.0));
  float2 hw = float2(abs(b.x), b.y);
  float head = segDist(hw, float2(0.0, 0.0), float2(24.0, 24.0)) - 4.0;
  float arrow = min(shaft, head);
  col = mix(col, float3(1.0, 0.95, 0.77), (1.0 - smoothstep(0.0, 1.5, arrow)) * pulse);
  col += float3(1.0, 0.9, 0.6) * exp(-max(arrow, 0.0) / 12.0) * 0.35 * pulse;
  col += float3(1.0, 0.95, 0.8) * sparkle(xy + float2(0.0, time * 30.0), 18.0, 0.15, 2.5) * 0.7;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
