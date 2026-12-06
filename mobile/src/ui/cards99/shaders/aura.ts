// Aura viva de las Cartas 99: el fondo sobre el que se pinta la ilustración (en «screen»).
// Degradado vertical de c0 a c1; nebulosa lenta (una fbm) que se aleja con la inclinación;
// contraluz que respira detrás de la figura con rayos lentos; encima, el motivo de partículas
// en el color de luz c2, con núcleo casi blanco en los picos. Como mucho 2 fbm por píxel
// (la segunda solo en la niebla).
import { COMMON } from '../../prodigy/shaders/common';
import type { Motif } from '../look';
import { MOTIFS_SKSL } from './motifs';
import { CARD99_UNIFORMS } from './uniforms';

export const MOTIF_INDEX: Record<Motif, number> = {
  BRASAS: 0,
  POLVO: 1,
  CHISPAS: 2,
  BURBUJAS: 3,
  NIEBLA: 4,
};

export const AURA_SKSL = `${CARD99_UNIFORMS}
uniform half4 c0;
uniform half4 c1;
uniform half4 c2;
uniform float motif;
${COMMON}
${MOTIFS_SKSL}
half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float2 p = (xy - 0.5 * resolution) / resolution.y;
  float3 deep = float3(c0.rgb);
  float3 mid = float3(c1.rgb);
  float3 light = float3(c2.rgb);
  float3 col = mix(deep, mid * 0.75, smoothstep(0.0, 1.0, uv.y));

  // Nebulosa: va contra la inclinación (y menos que las partículas), así parece más lejana.
  float2 q = p * 2.4 - tilt * 0.12 + float2(time * 0.015, -time * 0.025);
  float n = fbm(q);
  float wisp = noise(q * 3.2 + n * 2.0 + time * 0.04);
  float cloud = smoothstep(0.38, 0.8, n);
  col = col * (0.55 + 0.8 * n) + mix(mid, light, 0.45) * cloud * 0.3;
  col += light * cloud * wisp * wisp * 0.22;

  // Contraluz detrás de la figura, que respira, con rayos lentos que giran.
  float2 cp = (p - float2(0.0, -0.1) + tilt * 0.04) * float2(1.15, 1.0);
  float r = length(cp);
  float breathe = 0.85 + 0.15 * sin(time * 0.9);
  col += mix(mid, light, 0.6) * exp(-r * r * 7.0) * 0.22 * breathe;
  float rays = noise(cp / (r + 0.001) * 4.0 + float2(time * 0.08, -time * 0.05));
  col += light * pow(rays, 4.0) * exp(-r * 2.6) * smoothstep(0.02, 0.22, r) * 0.3 * breathe;

  // Partículas: más suaves sobre la figura, plenas hacia los bordes.
  float s = motifLight(xy) * (0.5 + 0.5 * smoothstep(0.12, 0.4, r));
  col += light * s * 0.85 + mix(light, float3(1.0), 0.6) * smoothstep(0.8, 1.6, s) * 0.45;

  col *= 1.0 - 0.45 * smoothstep(0.35, 0.8, length(p * float2(1.3, 1.0)));
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
