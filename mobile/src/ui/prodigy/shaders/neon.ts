// Poder «Neón»: tubos de neón y estelas de luz.
// Fondo: pared oscura con neblina (fbm 1) y líneas de barrido; delante (con más paralaje), un
// sello de tubos nítidos: anillo, triángulo, rombo y dos tubos laterales, cada uno con su
// zumbido y apagones breves; estelas de luz recorren el anillo en sentidos opuestos y suben por los
// tubos laterales. Franja cromática: rojo y azul se separan según la inclinación.
// Partículas: estelas cortas y muy rápidas que cruzan en horizontal por carriles, hacia ambos lados.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

export const NEON_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
float tube(float d) {
  return (1.0 - smoothstep(0.0025, 0.0045, d)) * 1.2 + exp(-d * 55.0) * 0.6 + exp(-d * 14.0) * 0.18;
}

float sdTri(float2 p, float r) {
  float2 q = float2(abs(p.x) - r, p.y + r / 1.7320508);
  if (q.x + 1.7320508 * q.y > 0.0) {
    q = float2(q.x - 1.7320508 * q.y, -1.7320508 * q.x - q.y) / 2.0;
  }
  q.x -= clamp(q.x, -2.0 * r, 0.0);
  return -length(q) * sign(q.y);
}

// Brillo del sello en p; fl = zumbido de cada tubo (anillo, triángulo, rombo, laterales).
float sigil(float2 p, float4 fl) {
  float2 cp = p - float2(0.0, -0.06);
  float dc = abs(length(cp) - 0.19);
  float dt = abs(sdTri(float2(cp.x, -cp.y + 0.02), 0.105));
  float dd = abs(abs(cp.x) + abs(cp.y) - 0.07) * 0.7071;
  float2 sp = float2(abs(p.x) - 0.285, p.y);
  float ds = length(float2(sp.x, max(abs(sp.y) - 0.36, 0.0)));
  float g = tube(dc) * fl.x + tube(dt) * fl.y + tube(dd) * fl.z + tube(ds) * fl.w;
  float a = atan(cp.y, cp.x) / TAU;
  float run = pow(fract(a - time * 0.45), 14.0) + pow(fract(-a - time * 0.31 + 0.5), 14.0);
  g += run * exp(-dc * 70.0) * 2.0 * fl.x;
  float up = pow(fract(-p.y * 1.4 + time * 0.9 + step(0.0, p.x) * 0.5), 18.0);
  g += up * exp(-ds * 70.0) * 2.0 * fl.w;
  return g;
}

float buzz(float i) {
  float drop = step(0.06, hash(float2(floor(time * 14.0), i))) * 0.85 + 0.15;
  return (0.9 + 0.1 * sin(time * 110.0 + i * 2.0)) * drop;
}

half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 glow = float3(c1.rgb);
  float3 core = float3(c2.rgb);

  float haze = fbm(p * 3.0 + float2(time * 0.03, 0.0));
  float r = length(p - float2(0.0, -0.06));
  float3 col = deep * (0.7 + 0.7 * haze) + glow * 0.12 * exp(-r * 3.0) * haze;
  col *= 0.94 + 0.06 * sin(xy.y * 2.5);

  float4 fl = float4(buzz(1.0), buzz(2.0), buzz(3.0), buzz(4.0));
  float2 tp = p + tilt * 0.03;
  float2 fringe = float2(0.004 + tilt.x * 0.012, tilt.y * 0.008);
  float gR = sigil(tp + fringe, fl);
  float gG = sigil(tp, fl);
  float gB = sigil(tp - fringe, fl);
  col += glow * gG * 0.8 + core * smoothstep(0.9, 1.8, gG) * 0.7;
  col += float3(1.0, 0.25, 0.55) * max(gR - gG, 0.0) * 0.5 + float3(0.25, 0.55, 1.0) * max(gB - gG, 0.0) * 0.5;
  return finish(col, deep, p);
}
`;

export const NEON_FX = `${FX_UNIFORMS}
${COMMON}
float streaks(float2 xy, float rowH, float period, float seed) {
  float row = floor(xy.y / rowH);
  float h = hash(float2(row, seed));
  float dir = h < 0.5 ? -1.0 : 1.0;
  float speed = 220.0 + 320.0 * hash(float2(row, seed + 1.0));
  float g = xy.x - dir * time * speed;
  float cell = floor(g / period);
  float hc = hash(float2(cell, row + seed));
  if (hc < 0.55) { return 0.0; }
  float u = fract(g / period) * period;
  float tr = (period * 0.5 - u) * dir;
  float len = 18.0 + 30.0 * hc;
  float trail = step(0.0, tr) * (1.0 - smoothstep(0.0, len, tr));
  float headGlow = exp(-abs(tr) * 0.6);
  float dy = (fract(xy.y / rowH) - 0.5) * rowH;
  float thick = exp(-dy * dy / 0.9);
  return (trail * trail + headGlow) * thick;
}

half4 main(float2 xy) {
  float a = streaks(xy + tilt * 22.0, 14.0, 170.0, 1.0);
  float b = streaks(xy + tilt * 10.0, 9.0, 120.0, 5.0) * 0.6;
  float s = (a + b) * ignite;
  float3 col = float3(c1.rgb) * s + float3(c2.rgb) * smoothstep(0.6, 1.2, s) * 0.7;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
