// Capa de fondo: tormenta profunda con núcleo eléctrico y rayos ramificados que avanzan y
// vuelven a caer. Campo con fbm de dominio deformado (3 fbm por píxel) cuyas isolíneas son
// venas eléctricas; seis rayos radiales con una rama cada uno; destello doble cada 2,8 s.
import { CARD_UNIFORMS, COMMON } from './common';

export const STORM_SKSL = `${CARD_UNIFORMS}
uniform half4 c0;
uniform half4 c1;
uniform half4 c2;
${COMMON}
float line(float d) {
  return (1.0 - smoothstep(0.0, 0.0045, d)) + exp(-d * 60.0) * 0.45;
}

half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 elec = float3(c1.rgb);
  float3 core = float3(c2.rgb);

  float2 q = p * 2.4;
  float2 warp = float2(fbm(q + float2(0.0, time * 0.18)), fbm(q + float2(5.2, 1.3) - float2(time * 0.13, 0.0)));
  float storm = fbm(q * 1.4 + warp * 2.2 + float2(0.0, -time * 0.25));
  float3 col = deep * (1.0 + 1.5 * warp.y) + elec * 0.28 * smoothstep(0.3, 0.9, storm);

  float cyc = fract(time / 2.8);
  float f1 = (cyc - 0.08) * 28.0;
  float f2 = (cyc - 0.16) * 30.0;
  float flash = exp(-f1 * f1) + 0.6 * exp(-f2 * f2);

  float vein = 1.0 - smoothstep(0.0, 0.018, abs(storm - 0.5));
  col += elec * vein * (0.35 + 0.9 * flash);

  float2 cp = p - float2(0.0, -0.06);
  float r = length(cp);
  float pulse = 0.8 + 0.2 * sin(time * 5.3) * sin(time * 1.7);
  col += elec * exp(-r * 4.5) * 0.9 * pulse + core * exp(-r * 13.0) * 1.3 * pulse;

  float jit = floor(time * 15.0);
  float glow = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float ang = fi * TAU / 6.0 + 0.5 * sin(time * 0.3 + fi * 1.7);
    float2 d = float2(cos(ang), sin(ang));
    float along = dot(cp, d);
    float perp = dot(cp, float2(-d.y, d.x));
    float phase = time * 0.55 + hash(float2(fi, 2.0));
    float life = fract(phase);
    float reach = 0.08 + 0.55 * life + 0.3 * flash;
    float energy = 1.0 - life * 0.7 + flash;
    float wob = (noise(float2(along * 8.0, fi * 11.0 + jit * 0.37)) - 0.5) * 0.16
      + (noise(float2(along * 34.0, fi * 5.0 + jit)) - 0.5) * 0.04;
    float mask = step(0.0, along) * (1.0 - smoothstep(reach - 0.06, reach, along));
    glow += line(abs(perp - wob * along * 2.2)) * mask * energy;

    // Rama: nace al 35 % del rayo y se abre 0,6 rad hacia un lado que cambia en cada caída.
    float side = hash(float2(fi, floor(phase))) < 0.5 ? -1.0 : 1.0;
    float ba = ang + 0.6 * side;
    float2 bd = float2(cos(ba), sin(ba));
    float2 bp = cp - d * reach * 0.35;
    float bAlong = dot(bp, bd);
    float bWob = (noise(float2(bAlong * 14.0, fi * 3.0 + jit * 0.5)) - 0.5) * 0.15;
    float bPerp = dot(bp, float2(-bd.y, bd.x)) - bWob * bAlong * 2.5;
    float bLen = reach * 0.4;
    float bMask = step(0.0, bAlong) * (1.0 - smoothstep(bLen - 0.04, bLen, bAlong));
    glow += line(abs(bPerp)) * bMask * energy * 0.7;
  }
  col += elec * glow * 1.1 + core * glow * glow * 0.35;
  col += core * flash * 0.12;

  col = mix(deep * 0.5, col, ignite);
  col *= 1.0 - 0.55 * smoothstep(0.25, 0.75, length(p * float2(1.25, 1.0)));
  col = 1.0 - exp(-col * 1.5);
  return half4(half3(col), 1.0);
}
`;
