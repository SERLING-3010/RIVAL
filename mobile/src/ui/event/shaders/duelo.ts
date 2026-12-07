// Duelo: rojo contra azul. La carta partida en diagonal como en el lienzo; la costura blanca late como
// si chocaran, saltan chispas desde ella, cada lado ondula con su energía y abajo oscurece para el texto.
import { eventShader } from './common';

export const COLORS = ['#C0182F', '#1D4ED8', '#FFFFFF'] as const;

export const SKSL = eventShader(`
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = ev(xy);
  float2 dir = float2(sin(radians(115.0)), -cos(radians(115.0)));
  float len = abs(240.0 * dir.x) + abs(340.0 * dir.y);
  float wob = fbm(float2(p.y / 30.0, time * 0.6)) * 8.0 - 4.0;
  float s = (dot(p - float2(120.0, 170.0), dir) + wob) / len;
  float3 col = s < 0.0 ? float3(c0.rgb) : float3(c1.rgb);
  col *= 0.88 + 0.2 * fbm(p / 40.0 + float2(s < 0.0 ? -time * 0.2 : time * 0.2, 0.0));
  float seam = abs(s) * len;
  float pulse = 0.6 + 0.4 * pow(0.5 + 0.5 * sin(time * TAU / 1.2), 3.0);
  col = mix(col, float3(c2.rgb), 1.0 - smoothstep(2.0, 4.5, seam));
  col += float3(1.0) * exp(-seam / 10.0) * 0.35 * pulse;
  float2 sp = p + float2(time * 30.0 * sign(s), -time * 10.0);
  col += float3(1.0, 0.95, 0.85) * sparkle(sp, 14.0, 0.2, 4.0) * exp(-seam / 30.0) * 1.2;
  col *= 1.0 - smoothstep(150.0, 260.0, p.y) * 0.55;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`);
