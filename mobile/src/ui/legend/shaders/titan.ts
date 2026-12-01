// Titán: piedra de fbm con grano fino y grietas doradas (valles de otro fbm) que pulsan cada 1,6 s.
import { shader } from './noise';

export const COLORS = ['#2B2B2E', '#8A857C', '#FFD36A'] as const; // sombra, piedra, oro

export const SKSL = shader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = float2(uv.x * resolution.x / resolution.y, uv.y);

  float stone = fbm(p * 3.2);
  float grain = noise(xy * 0.35) * 0.08;
  float3 col = mix(float3(c0.rgb), float3(c1.rgb), clamp(stone * 1.3 - 0.15 + uv.y * 0.2, 0.0, 1.0));
  col += grain - 0.04;

  // Grietas: donde el segundo fbm pasa por 0,5; el oro respira con un seno de 1,6 s.
  float r = abs(fbm(p * 1.8 + 3.0) - 0.5);
  float pulse = 0.45 + 0.55 * (0.5 + 0.5 * sin(time * TAU / 1.6));
  float crack = (1.0 - smoothstep(0.0, 0.03, r));
  float glow = (1.0 - smoothstep(0.0, 0.13, r)) * 0.45;
  col = mix(col, col * 0.4, (1.0 - smoothstep(0.0, 0.05, r)));
  col += float3(c2.rgb) * (crack + glow) * pulse;
  return half4(half3(col), 1.0);
}
`);
