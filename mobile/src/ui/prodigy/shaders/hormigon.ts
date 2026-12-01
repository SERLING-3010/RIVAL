// Poder «Hormigón»: erupción de concreto. Ciclo de 4 s que comparten fondo y partículas.
// Fondo: pared de concreto rugoso (fbm 1, poros); al empezar el ciclo, cinco losas brotan desde
// abajo con rebote, la imagen tiembla por el impacto, una telaraña de grietas brillantes se
// extiende desde el punto de impacto y una nube de polvo (fbm 2) se levanta y se asienta.
// Al final del ciclo las losas se hunden y las grietas se apagan.
// Partículas: trozos pesados y angulosos lanzados hacia arriba que giran y caen con gravedad.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

export const HORMIGON_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
float crack(float d) {
  return (1.0 - smoothstep(0.0, 0.0028, d)) + exp(-d * 90.0) * 0.5;
}

half4 main(float2 xy) {
  float ct = fract(time / 4.0) * 4.0;
  float2 jolt = float2(hash(float2(floor(time * 40.0), 1.0)), hash(float2(floor(time * 40.0), 2.0))) - 0.5;
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05 + jolt * 0.024 * exp(-ct * 6.0);
  float3 deep = float3(c0.rgb);
  float3 glow = float3(c1.rgb);
  float3 concrete = float3(c2.rgb);

  float tex = fbm(p * 7.0);
  float pores = smoothstep(0.78, 0.84, noise(p * 60.0));
  float3 col = mix(deep, concrete * 0.45, tex) * (1.0 - 0.35 * pores);

  // Telaraña de grietas: radios ondulados y anillos poligonales rotos, crecen tras el impacto.
  float2 cp = p - float2(0.0, 0.02);
  float r = length(cp);
  float n = 11.0;
  float aw = atan(cp.y, cp.x) + 0.25 * (noise(float2(r * 9.0, 1.0)) - 0.5);
  float u = fract(aw / TAU * n) - 0.5;
  float radial = abs(u) * TAU / n * r;
  float sectorId = floor(aw / TAU * n);
  float rr = r * cos(u * TAU / n);
  float ringId = floor(rr / 0.075 + 0.5);
  float ringD = abs(rr - ringId * 0.075);
  float keep = step(0.35, hash(float2(sectorId, ringId))) * step(0.5, ringId);
  float sink = smoothstep(3.3, 4.0, ct);
  float reach = 0.5 * smoothstep(0.0, 0.45, ct) * (1.0 - sink);
  float mask = 1.0 - smoothstep(reach - 0.05, reach, r);
  float cracks = (crack(radial) + crack(ringD) * keep) * mask;
  float burn = 0.55 + 1.4 * exp(-ct * 2.0);
  col += glow * cracks * burn + glow * exp(-min(radial, ringD + (1.0 - keep)) * 50.0) * 0.25 * mask * burn;
  col += mix(glow, float3(1.0), 0.5) * exp(-ct * 10.0) * exp(-r * 4.0) * 0.9;

  // Losas que brotan desde abajo con rebote; se guarda la de delante para texturizarla una vez.
  float slab = 0.0;
  float rise = 0.0;
  float shade = 0.0;
  float lit = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float hx = hash(float2(fi, 3.0));
    float x0 = -0.3 + fi * 0.15 + (hx - 0.5) * 0.04;
    float wdt = 0.045 + 0.025 * hx;
    float tt = clamp((ct - 0.06 * fi * hx) / 0.35, 0.0, 1.0) - 1.0;
    float ease = 1.0 + 2.70158 * tt * tt * tt + 1.70158 * tt * tt;
    float hgt = (0.1 + 0.2 * hash(float2(fi, 8.0))) * ease * (1.0 - sink);
    float lean = (hash(float2(fi, 5.0)) - 0.5) * 0.6;
    float top = 0.5 - hgt + lean * (p.x - x0);
    float inX = 1.0 - smoothstep(wdt - 0.003, wdt, abs(p.x - x0));
    float m = inX * smoothstep(top - 0.002, top + 0.002, p.y);
    float face = 0.75 + 0.25 * clamp((x0 - p.x) / wdt, -1.0, 1.0) - (p.y - top) * 0.9;
    slab = max(slab, m);
    shade = mix(shade, face, m);
    rise = mix(rise, hgt, step(0.5, m));
    lit = max(lit, exp(-abs(p.y - top) * 260.0) * inX * step(0.01, hgt));
  }
  float slabTex = 0.6 + 0.4 * noise((p + float2(0.0, rise)) * 34.0);
  float3 slabCol = concrete * slabTex * clamp(shade, 0.2, 1.1) * 0.85;
  col = mix(col, slabCol, slab) + mix(concrete, float3(1.0), 0.3) * lit * 0.55;

  // Polvo: nube que se levanta abajo tras el impacto y se va asentando.
  float dust = fbm(p * 2.5 + float2(time * 0.08, -time * 0.15));
  float low = smoothstep(0.0, 0.45, p.y);
  float amount = low * (0.3 + 0.9 * exp(-ct * 1.2)) * smoothstep(0.35, 0.75, dust);
  col = mix(col, concrete * 0.65 + glow * 0.06, amount * 0.6);
  return finish(col, deep, p);
}
`;

export const HORMIGON_FX = `${FX_UNIFORMS}
${COMMON}
half4 main(float2 xy) {
  float2 p = xy + tilt * 18.0;
  float ct = fract(time / 4.0) * 4.0;
  float body = 0.0;
  float rim = 0.0;
  for (int i = 0; i < 20; i++) {
    float fi = float(i);
    float h1 = hash(float2(fi, 1.3));
    float h2 = hash(float2(fi, 7.1));
    float h3 = hash(float2(fi, 4.7));
    float t = ct - 0.05 - 0.15 * h3;
    float2 start = float2(resolution.x * (0.1 + 0.8 * h1), resolution.y + 8.0);
    float2 vel = float2((h2 - 0.5) * 170.0, -(330.0 + 230.0 * h3));
    float2 pos = start + vel * t + float2(0.0, 260.0 * t * t);
    float2 d = p - pos;
    float ang = t * (4.0 + 8.0 * h2) * (h1 < 0.5 ? -1.0 : 1.0) + h3 * 6.0;
    float cs = cos(ang);
    float sn = sin(ang);
    float2 rd = float2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
    float sz = 2.5 + 5.5 * h2 * h2;
    float box = max(abs(rd.x), abs(rd.y) * 1.35) + 0.25 * abs(rd.x + rd.y);
    float live = step(0.0, t);
    float solid = (1.0 - smoothstep(sz - 1.0, sz, box)) * live;
    body += solid * (0.6 + 0.4 * clamp(-(rd.x + rd.y) / sz, -1.0, 1.0));
    rim += exp(-abs(box - sz) * 0.9) * live * exp(-t * 1.5);
  }
  float3 chunk = mix(float3(c2.rgb), float3(0.78, 0.75, 0.7), 0.45);
  float3 col = (chunk * min(body, 1.0) + float3(c1.rgb) * rim * 0.6) * ignite;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
