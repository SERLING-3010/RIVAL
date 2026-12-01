// Poder «Ceniza»: humo y ceniza.
// Fondo: humo que sube enroscándose (flujo con fbm; 3 fbm por píxel: deformación, densidad y una
// segunda muestra desplazada hacia la luz para darle volumen), un resplandor de brasa debajo del
// humo, motas incandescentes que parpadean y un frente de quemado que consume y rehace los bordes
// de la carta con un filo encendido.
// Partículas: copos de ceniza que suben girando en remolinos; algunos arden y se consumen.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

export const CENIZA_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 smokeTone = float3(c1.rgb);
  float3 ember = float3(c2.rgb);

  // Humo: el dominio se curva con w y todo sube (y negativa es arriba).
  float2 q = p * 2.2;
  float w = fbm(q + float2(0.0, time * 0.12));
  float2 flow = float2(w * 1.8 + time * 0.04, time * 0.22 + w * 0.6);
  float smoke = fbm(q * 1.3 + flow);
  float lit = fbm(q * 1.3 + flow + float2(0.05, 0.06));
  float shade = clamp((smoke - lit) * 6.0 + 0.5, 0.0, 1.0);
  float dens = smoothstep(0.35, 0.8, smoke);

  float2 cp = p - float2(0.0, -0.02);
  float r = length(cp);
  float breathe = 0.85 + 0.15 * sin(time * 2.3) * sin(time * 0.9);
  float glow = exp(-r * 4.0) * breathe;
  float3 col = mix(deep, smokeTone, dens * (0.25 + 0.45 * shade));
  col += ember * glow * (1.0 - 0.6 * dens) * 0.9 + ember * exp(-r * 12.0) * 0.75 * breathe;
  col += ember * dens * shade * glow * 0.35;

  // Motas incandescentes que suben con el humo.
  float n = noise(p * 48.0 + float2(w * 3.0, time * 0.8));
  float fleck = smoothstep(0.88, 0.97, n) * (0.5 + 0.5 * sin(time * 7.0 + n * 60.0));
  col += ember * fleck * (1.0 - 0.7 * dens) * 1.3;

  // Bordes que se queman y se rehacen; el frente brilla.
  float edge = max(abs(p.x) / 0.35, abs(p.y) / 0.5);
  float burn = edge + (smoke - 0.5) * 0.6 - (0.86 + 0.05 * sin(time * 0.45));
  col = mix(col, deep * 0.15, smoothstep(0.0, 0.05, burn));
  col += ember * exp(-abs(burn) * 45.0) * 0.9;
  return finish(col, deep, p);
}
`;

export const CENIZA_FX = `${FX_UNIFORMS}
${COMMON}
// Devuelve (ceniza gris, brasa) de una rejilla de copos que sube.
float2 ash(float2 xy, float size, float speed, float seed) {
  float column = floor(xy.x / size);
  float rise = time * speed * (0.5 + 0.7 * hash(float2(column, seed)));
  float2 g = float2(xy.x, xy.y + rise * size);
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.55) { return float2(0.0); }
  float h2 = hash(cell * 1.7 + seed + 4.4);
  float life = fract(time * (0.18 + 0.25 * h2) + h * 5.0);
  float ang = time * (1.0 + 2.0 * h) + h2 * TAU;
  float2 pos = float2(0.5) + 0.2 * float2(cos(ang), sin(ang * 1.3));
  float2 d = (f - pos) * size;
  float spin = time * (1.5 + 3.0 * h2) + h * TAU;
  float cs = cos(spin);
  float sn = sin(spin);
  float2 rd = float2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
  float burning = step(0.78, h2);
  float rad = (1.0 + 2.2 * h) * (1.0 - 0.75 * burning * life);
  float k = length(rd * float2(1.0, 2.6)) / rad;
  float flake = exp(-k * k);
  float fade = sin(3.14159 * life);
  float grey = flake * fade * (1.0 - burning);
  float hot = (flake + 0.4 * exp(-k * 0.8)) * burning * (1.0 - life) * (0.7 + 0.3 * sin(time * 20.0 + h * 9.0));
  return float2(grey, hot);
}

half4 main(float2 xy) {
  float2 a = ash(xy + tilt * 20.0, 20.0, 0.7, 2.0);
  float2 b = ash(xy + tilt * 10.0, 12.0, 0.5, 6.0) * 0.7;
  float2 s = (a + b) * ignite;
  float3 greyTone = mix(float3(0.62, 0.6, 0.57), float3(c1.rgb), 0.3);
  float3 col = greyTone * s.x * 0.9 + float3(c2.rgb) * s.y * 1.4;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
