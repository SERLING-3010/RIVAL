// Poder «Hormigón»: campo de columnas hexagonales de piedra (tipo basalto) visto desde arriba en
// falso 3D. Cada columna sube y baja con su fase (ola) y algunas golpean hacia arriba.
// Fondo: para cada píxel solo se miran 3 celdas en vertical (la propia y las de abajo, cuyas
// paredes pueden taparlo); gana la de más abajo en pantalla (está delante). La cara superior se
// desplaza hacia arriba según la altura y deja ver las paredes laterales, más oscuras hacia la base
// (oclusión). Cara superior con textura de concreto (fbm 1), bisel iluminado desde arriba a la
// izquierda (la luz sigue la inclinación) y juntas oscuras; si la piedra es oscura (Villano), las
// juntas brillan en rojo. Nubes de polvo (fbm 2) al golpear, mirando la celda y sus 6 vecinas.
// Partículas: esquirlas que saltan del golpe y caen con gravedad, y bocanadas de polvo.
import { BG_UNIFORMS, COMMON, FINISH, FX_UNIFORMS } from './common';
import { HEX_FIELD } from './hexfield';

export const HORMIGON_BG = `${BG_UNIFORMS}
${COMMON}
${FINISH}
${HEX_FIELD}
half4 main(float2 xy) {
  float2 p = (xy - 0.5 * resolution) / resolution.y + tilt * 0.05;
  float3 deep = float3(c0.rgb);
  float3 glow = float3(c1.rgb);
  float3 stone = float3(c2.rgb);
  float lum = dot(stone, float3(0.3, 0.59, 0.11));
  float seamK = clamp((1.0 - lum) * (1.0 - lum) * 2.0, 0.12, 1.0);
  float warm = clamp(lum * 1.4, 0.0, 1.0);
  float2 L = normalize(float2(-0.6 + tilt.x * 1.5, -0.8 + tilt.y * 1.5));
  float2 g = p / HEX_S;

  float best = -10000.0;
  float2 id = float2(0.0);
  float kind = 0.0;
  float2 local = float2(0.0);
  float hgt = 0.0;
  float wallT = 0.0;
  for (int k = 0; k < 3; k++) {
    float2 c = hexCenter(g + float2(0.0, float(k) * 0.43));
    float h = columnHeight(c);
    float x = g.x - c.x;
    float hh = hexHalf(x);
    float yTop = g.y + h - c.y;
    float isTop = step(abs(yTop), hh);
    float isWall = step(hh, yTop) * step(g.y - c.y, hh) * step(0.0, hh);
    if (max(isTop, isWall) > 0.5 && c.y > best) {
      best = c.y;
      id = c;
      kind = isTop > 0.5 ? 2.0 : 1.0;
      local = float2(x, yTop);
      hgt = h;
      wallT = (yTop - hh) / max(h, 0.001);
    }
  }

  float tex = fbm(local * 2.5 + id * 3.7);
  float pulse = 0.6 + 0.4 * sin(time * 2.0 + g.x * 0.7 + g.y * 0.5);
  float3 col = deep * 0.25 + glow * seamK * 0.9 * pulse;
  if (kind > 1.5) {
    float edgeD = min(hexHalf(local.x) - abs(local.y), (HEX_K * 0.5 - abs(local.x)) * 0.866);
    float rim = 1.0 - smoothstep(0.0, 0.09, edgeD);
    float bevel = rim * dot(normalize(local + 0.0001), L);
    float bright = 0.6 + 0.35 * tex + 0.3 * hgt + 0.35 * bevel;
    col = stone * bright * mix(float3(1.0), glow, 0.35 * warm);
    col += glow * seamK * 0.3 * (1.0 - smoothstep(0.0, 0.04, edgeD));
  } else if (kind > 0.5) {
    float side = local.x < 0.0 ? -1.0 : 1.0;
    float shade = 0.26 + 0.3 * max(dot(float2(0.87 * side, 0.5), L), 0.0);
    float streak = 0.85 + 0.15 * noise(float2(local.x * 14.0, id.x * 3.0 + id.y));
    col = stone * shade * streak * (1.0 - 0.6 * wallT);
    col += stone * 0.25 * exp(-abs(local.x) * 40.0) * (1.0 - wallT);
    col += glow * seamK * 0.6 * smoothstep(0.7, 1.0, wallT) * pulse;
  }

  // Polvo de los golpes: la celda propia y sus seis vecinas (puntos exactos de la red).
  float2 home = hexCenter(g);
  float puff = 0.0;
  for (int k = 0; k < 7; k++) {
    float2 c = hexSnap(home + hexNeighbor(k));
    float t = sinceSlam(c);
    float amt = slammer(c) * step(0.0, t) * exp(-t * 2.2);
    float rad = min(0.55 + t * 1.3, 1.0);
    puff += amt * smoothstep(rad, rad * 0.35, length((g - c) * float2(1.0, 1.4)));
  }
  float dust = fbm(g * 0.5 + float2(time * 0.3, -time * 0.4));
  col = mix(col, mix(stone, float3(0.85), 0.35) * 0.8, clamp(puff * (0.4 + 0.8 * dust), 0.0, 0.75));
  return finish(col, deep, p);
}
`;

export const HORMIGON_FX = `${FX_UNIFORMS}
${COMMON}
${HEX_FIELD}
half4 main(float2 xy) {
  float2 g = ((xy - 0.5 * resolution) / resolution.y + tilt * 0.08) / HEX_S;
  float chips = 0.0;
  float dust = 0.0;
  // Las esquirlas suben: vienen de la celda propia, de sus vecinas laterales y de las de abajo.
  float2 home = hexCenter(g);
  for (int k = 0; k < 6; k++) {
    float2 c = hexSnap(home + (k == 0 ? float2(0.0) : k == 1 ? float2(1.0, 0.0) : k == 2 ? float2(-1.0, 0.0)
      : k == 3 ? float2(0.5, 0.8660254) : k == 4 ? float2(-0.5, 0.8660254) : float2(0.0, 1.7320508)));
    float t = sinceSlam(c);
    float on = slammer(c) * step(0.0, t) * (1.0 - smoothstep(0.9, 1.2, t));
    float2 top = c - float2(0.0, columnHeight(c));
    for (int j = 0; j < 5; j++) {
      float fj = float(j);
      float h1 = hash(c + fj * 1.37);
      float h2 = hash(c * 1.7 + fj * 2.11);
      float2 vel = float2((h1 - 0.5) * 0.7, -(1.6 + 1.6 * h2));
      float2 d = g - (top + vel * t + float2(0.0, 2.25 * t * t));
      float ang = t * (6.0 + 8.0 * h1);
      float cs = cos(ang);
      float sn = sin(ang);
      float2 rd = float2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
      float sz = 0.06 + 0.07 * h2;
      float box = max(abs(rd.x), abs(rd.y) * 1.3) + 0.25 * abs(rd.x + rd.y);
      float lit = 0.6 + 0.4 * clamp(-(rd.x + rd.y) / sz, -1.0, 1.0);
      chips += (1.0 - smoothstep(sz * 0.8, sz, box)) * lit * on;
    }
    for (int j = 0; j < 2; j++) {
      float h1 = hash(c + float(j) * 4.3 + 0.7);
      float2 d = g - (top + float2((h1 - 0.5) * (0.4 + t * 0.9), -0.25 * t - 0.05));
      float rad = 0.08 + 0.18 * t;
      dust += exp(-dot(d, d) / (rad * rad)) * exp(-t * 2.2) * 0.5 * on;
    }
  }
  float3 chip = mix(float3(c2.rgb), float3(0.78, 0.75, 0.7), 0.45);
  float3 col = (chip * min(chips, 1.0) + mix(float3(c2.rgb), float3(0.9), 0.4) * min(dust, 1.0) * 0.45) * ignite;
  return half4(half3(clamp(col, 0.0, 1.0)), 1.0);
}
`;
