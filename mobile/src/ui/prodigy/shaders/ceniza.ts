// Poder «Ceniza»: la carta arde como papel y se rehace (ciclo de 6,5 s).
// Fondo: un frente de quemado de borde orgánico (fbm 1) avanza desde los bordes y desde abajo,
// y se abren focos sueltos por dentro (fbm 2). Justo en el frente, un filo fino incandescente
// (color de núcleo → brasa); detrás, papel carbonizado con textura de ceniza y brasas que
// laten; más adentro, agujeros que dejan ver un fondo aún más oscuro. Por delante del frente el
// papel se tuesta. Después el frente retrocede y la carta se restaura.
// Partículas: copos de ceniza que se desprenden de la zona quemada y suben girando; los que
// nacen cerca del frente arden y se consumen.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';

// Avance del quemado (0 = carta entera) y distancia al borde, con el borde inferior por delante.
const BURN = `
float burnLevel() {
  float ph = fract(time / 6.5);
  return 0.22 * smoothstep(0.0, 0.6, ph) * (1.0 - smoothstep(0.72, 1.0, ph));
}

float edgeField(float2 p) {
  float e = min(0.35 - abs(p.x), 0.5 - abs(p.y));
  return min(e, (0.5 - p.y) * 0.6) + 0.11;
}
`;

export const CENIZA_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
${BURN}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 ash = float3(c1.rgb);
  float3 core = float3(c2.rgb);
  float3 ember = core * float3(1.0, 0.55, 0.25);

  // s > 0: papel sano; s < 0: quemado; s < -0.05: agujero.
  float lvl = burnLevel();
  float rag = fbm(p * 4.0 + 1.3);
  float spots = fbm(p * 3.0 + 7.7);
  float s = min(edgeField(p) + (rag - 0.5) * 0.2, (0.85 - spots) * 1.2) - lvl;

  float r = length(p - float2(0.0, -0.04));
  float fiber = noise(p * float2(30.0, 90.0));
  float3 paper = deep * (1.0 + 0.6 * rag) + ash * 0.05 * fiber;
  paper += core * exp(-r * 4.0) * 0.45 + ember * exp(-r * 9.0) * 0.3;
  paper = mix(paper, deep * 0.35 + ember * 0.06, smoothstep(0.06, 0.0, s) * 0.75);

  float grain = noise(p * 55.0);
  float3 charred = deep * 0.16 + ash * 0.09 * (grain + rag * 0.5);
  float n = noise(p * 40.0 + float2(0.0, time * 0.3));
  float smolder = smoothstep(0.8, 0.95, n) * (0.5 + 0.5 * sin(time * 5.0 + n * 40.0));
  charred += ember * smolder * 0.9 * smoothstep(-0.05, -0.01, s);
  float3 hole = deep * 0.04;

  float3 col = mix(charred, paper, smoothstep(-0.003, 0.003, s));
  col = mix(hole, col, smoothstep(-0.056, -0.05, s));

  // Filo incandescente del frente y brillo tenue en el borde de los agujeros.
  float flick = 0.75 + 0.25 * noise(p * 25.0 + float2(time * 2.0, 0.0));
  col += mix(ember, core, exp(-abs(s) * 260.0)) * exp(-abs(s) * 110.0) * 1.6 * flick;
  col += ember * exp(-abs(s + 0.05) * 140.0) * 0.35;

  // Respaldo oscuro suave detrás de los datos.
  float back = smoothstep(0.1, 0.2, p.y) * (1.0 - smoothstep(0.36, 0.44, p.y)) * smoothstep(0.3, 0.15, abs(p.x));
  col *= 1.0 - 0.3 * back;
  return finish(col, deep, p);
}
`;

export const CENIZA_FX = `${FX_UNIFORMS}
${COMMON}
${BURN}
// Devuelve (ceniza gris, brasa) de una rejilla de copos que sube.
float2 ash(float2 xy, float size, float speed, float seed) {
  float column = floor(xy.x / size);
  float rise = time * speed * (0.5 + 0.7 * hash(float2(column, seed)));
  float2 g = float2(xy.x, xy.y + rise * size);
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.5) { return float2(0.0); }
  float h2 = hash(cell * 1.7 + seed + 4.4);
  float life = fract(time * (0.18 + 0.25 * h2) + h * 5.0);
  float ang = time * (1.0 + 2.0 * h) + h2 * TAU;
  float2 pos = float2(0.5) + 0.2 * float2(cos(ang), sin(ang * 1.3));
  float2 d = (f - pos) * size;
  float spin = time * (1.5 + 3.0 * h2) + h * TAU;
  float cs = cos(spin);
  float sn = sin(spin);
  float2 rd = float2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
  float burning = step(0.75, h2);
  float rad = (1.0 + 2.2 * h) * (1.0 - 0.75 * burning * life);
  float k = length(rd * float2(1.0, 2.6)) / rad;
  float flake = exp(-k * k);
  float grey = flake * sin(3.14159 * life) * (1.0 - burning);
  float hot = (flake + 0.4 * exp(-k * 0.8)) * burning * (1.0 - life) * (0.7 + 0.3 * sin(time * 20.0 + h * 9.0));
  return float2(grey, hot);
}

half4 main(float2 xy) {
  // Los copos visibles son los que vienen de la zona quemada, unos 40 px más abajo.
  float2 p = (xy + float2(0.0, 40.0) - 0.5 * resolution) / resolution.y;
  float lvl = burnLevel();
  float s = edgeField(p) + (noise(p * 4.0 + 1.3) - 0.5) * 0.2 - lvl;
  float burnt = smoothstep(0.02, -0.04, s) * smoothstep(0.0, 0.03, lvl);
  float front = exp(-abs(s) * 30.0) * smoothstep(0.0, 0.03, lvl);
  float2 a = ash(xy + tilt * 20.0, 20.0, 0.7, 2.0);
  float2 b = ash(xy + tilt * 10.0, 12.0, 0.5, 6.0) * 0.7;
  float2 v = (a + b) * ignite;
  float3 greyTone = mix(float3(0.62, 0.6, 0.57), float3(c1.rgb), 0.3);
  float3 col = greyTone * v.x * burnt * 0.6 + float3(c2.rgb) * v.y * (burnt + front) * 1.1;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
