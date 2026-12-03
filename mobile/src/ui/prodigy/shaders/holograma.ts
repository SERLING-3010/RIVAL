// Poder «Holograma»: proyección de luz sólida (ciclo de 6 s).
// Fondo: neblina (fbm 1) y un cono de proyector que sale de abajo con polvo en el haz (fbm 2);
// la figura (./hologramForm) se dibuja con líneas de luz que aparecen de abajo arriba tras una
// línea de barrido, se sostiene y parpadea al apagarse para volver a dibujarse. Líneas de
// exploración horizontales, una banda que sube, desfase cromático RGB (se abre con la
// inclinación y en los fallos), fallos de bloques que desgarran filas o pixelan la figura y se
// rehacen, y chispas de ruido de datos.
// Partículas: píxeles cuadrados que suben a saltos y parpadean; los que pasan por la figura se
// «encajan» en ella y brillan con el color secundario.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';
import { HOLO_FORM } from './hologramForm';

export const HOLOGRAMA_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
${HOLO_FORM}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 light = float3(c1.rgb);
  float3 second = float3(c2.rgb);
  float form = step(c1.g, c1.r);

  // Proyector: cono hacia arriba desde el borde inferior.
  float2 v = p - float2(0.0, 0.56);
  float ang = abs(atan(v.x, -v.y));
  float cone = smoothstep(0.42, 0.16, ang) * exp(-length(v) * 1.1);
  float beam = fbm(float2(p.x * 6.0, p.y * 2.0 - time * 0.4));
  float haze = fbm(p * 3.0 + time * 0.05);
  float3 col = deep * (0.7 + 0.6 * haze) + light * cone * (0.16 + 0.3 * beam);
  col += second * exp(-length(v) * 8.0) * 0.6;
  col *= 0.86 + 0.14 * sin(xy.y * 1.8 + time * 4.0);
  float band = fract(-p.y * 0.6 + time * 0.25) - 0.5;
  col += light * 0.06 * exp(-band * band * 200.0);

  // Dibujo de abajo arriba; al final del ciclo parpadea y se apaga.
  float ph = fract(time / 6.0);
  float scanY = 0.55 - 1.15 * smoothstep(0.0, 0.45, ph);
  float shown = smoothstep(scanY - 0.008, scanY + 0.008, p.y);
  float outFlick = mix(1.0, step(0.35, hash(float2(floor(time * 20.0), 7.0))), smoothstep(0.88, 0.92, ph));
  float vis = shown * outFlick * (1.0 - smoothstep(0.95, 1.0, ph));

  // Fallos: ráfagas breves que desplazan filas o pixelan bloques.
  float gt = floor(time * 9.0);
  float burst = step(0.75, hash(float2(gt, 4.0)));
  float row = floor(xy.y / 12.0);
  float tear = burst * step(0.8, hash(float2(row, gt)));
  float2 cp = p - float2(0.0, -0.04) + float2((hash(float2(row, gt + 1.0)) - 0.5) * 0.09 * tear, 0.0);
  float blk = burst * step(0.9, hash(floor(xy / 16.0) + gt));
  cp = mix(cp, floor(cp * 60.0) / 60.0, blk);

  float2 fr = float2(0.004 + tilt.x * 0.01 + tear * 0.012, tilt.y * 0.006);
  float gR = holoLine(construct(cp + fr, form));
  float gG = holoLine(construct(cp, form));
  float gB = holoLine(construct(cp - fr, form));
  float hum = 0.88 + 0.12 * sin(time * 60.0);
  float3 lines = light * gG * 0.9 + float3(1.0, 0.2, 0.3) * max(gR - gG, 0.0) * 0.5
    + float3(0.2, 0.5, 1.0) * max(gB - gG, 0.0) * 0.5 + second * smoothstep(1.0, 2.0, gG) * 0.6;
  col += lines * vis * hum;

  // Línea de barrido del dibujo.
  float sl = exp(-abs(p.y - scanY) * 120.0) * (1.0 - step(0.47, ph));
  col += mix(light, float3(1.0), 0.4) * sl * (0.3 + 0.7 * cone + 0.5 * gG);

  // Ruido de datos: píxeles sueltos que destellan.
  float2 cell = floor(xy / 3.0);
  float spark = step(0.996, hash(cell + floor(time * 12.0)));
  col += mix(light, second, hash(cell)) * spark * 0.9;
  return finish(col, deep, p);
}
`;

export const HOLOGRAMA_FX = `${FX_UNIFORMS}
${COMMON}
${HOLO_FORM}
// Devuelve (brillo, encaje en la figura) de una rejilla de píxeles que sube a saltos de 2 px.
float2 voxels(float2 xy, float size, float speed, float seed, float form) {
  float column = floor(xy.x / size);
  float rise = floor(time * speed * (0.6 + 0.8 * hash(float2(column, seed))) * size / 2.0) * 2.0;
  float2 g = float2(xy.x, xy.y + rise);
  float2 cell = floor(g / size);
  float2 f = fract(g / size);
  float h = hash(cell + seed);
  if (h < 0.78) { return float2(0.0); }
  float h2 = hash(cell * 1.9 + seed + 1.3);
  float2 pos = float2(0.3 + 0.4 * h2, 0.3 + 0.4 * h);
  float2 d = abs((f - pos) * size);
  float hs = 0.6 + 1.3 * h2;
  float box = max(d.x, d.y);
  float flick = step(0.25, hash(cell + floor(time * 15.0 + h * 7.0)));
  float shape = (step(box, hs) + exp(-box * 0.5) * 0.25) * flick;
  float2 center = ((cell + pos) * size - float2(0.0, rise) - 0.5 * resolution) / resolution.y;
  float snap = exp(-construct(center - float2(0.0, -0.04), form) * 90.0);
  return float2(shape, shape * snap);
}

half4 main(float2 xy) {
  float form = step(c1.g, c1.r);
  float2 a = voxels(xy + tilt * 22.0, 14.0, 1.1, 2.0, form);
  float2 b = voxels(xy + tilt * 10.0, 9.0, 0.7, 5.0, form) * 0.6;
  float2 s = (a + b) * ignite;
  float3 col = float3(c1.rgb) * s.x * 0.7 + mix(float3(c2.rgb), float3(1.0), 0.3) * s.y * 1.3;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
