// Piezas compartidas de los fondos animados de las cartas de nivel (SkSL), después del preámbulo de
// las láminas (uniformes y ruido). Distancias en píxeles del lienzo.
//   tierRim(xy)        distancia al contorno de la forma de carta (14 % de corte arriba, punta abajo)
//   hexGrid(xy, size)  trama de hexágonos: float4(línea 0–1, id.x, id.y, 0)
//   facet(p)           celda de Voronoi más cercana: float3(id.x, id.y, distancia)
//   sparkle(xy, cell, density, speed)  destellos en estrella que titilan
//   lightOn(id, light, sharp)  cuánto le pega a una celda una luz que gira
import { NOISE } from '../../legend/shaders/noise';

const COMMON = `
float segDist(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

float tierRim(float2 xy) {
  float w = resolution.x;
  float h = resolution.y;
  float2 a = float2(0.14 * w, 0.0);
  float2 b = float2(0.86 * w, 0.0);
  float2 c = float2(w, 0.08 * h);
  float2 d = float2(w, 0.88 * h);
  float2 e = float2(0.5 * w, h);
  float2 f = float2(0.0, 0.88 * h);
  float2 g = float2(0.0, 0.08 * h);
  float r = min(segDist(xy, a, b), segDist(xy, b, c));
  r = min(r, min(segDist(xy, c, d), segDist(xy, d, e)));
  r = min(r, min(segDist(xy, e, f), segDist(xy, f, g)));
  return min(r, segDist(xy, g, a));
}

float4 hexGrid(float2 xy, float size) {
  float2 hp = xy / size;
  float2 hs = float2(1.0, 1.7320508);
  float4 hc = floor(float4(hp, hp - float2(0.5, 1.0)) / hs.xyxy) + 0.5;
  float4 hh = float4(hp - hc.xy * hs, hp - (hc.zw + 0.5) * hs);
  bool first = dot(hh.xy, hh.xy) < dot(hh.zw, hh.zw);
  float2 hl = first ? hh.xy : hh.zw;
  float2 id = first ? hc.xy : hc.zw + 0.5;
  float2 ha = abs(hl);
  float edge = 0.5 - max(dot(ha, hs * 0.5), ha.x);
  return float4(1.0 - smoothstep(0.0, 0.06, edge), id, 0.0);
}

float3 facet(float2 p) {
  float2 ip = floor(p);
  float best = 9.0;
  float2 cell = float2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      float2 g = ip + float2(float(i), float(j));
      float2 o = g + float2(hash(g), hash(g + 5.3)) * 0.8 + 0.1;
      float dd = length(p - o);
      if (dd < best) { best = dd; cell = g; }
    }
  }
  return float3(cell, best);
}

float lightOn(float2 id, float2 light, float sharp) {
  float h = hash(id + 17.0);
  return pow(max(dot(float2(cos(h * TAU), sin(h * TAU)), light), 0.0), sharp);
}

float sparkle(float2 xy, float cell, float density, float speed) {
  float2 g = xy / cell;
  float2 gi = floor(g);
  float r = hash(gi + 41.0);
  float2 c = (float2(hash(gi + 1.3), hash(gi + 7.1)) * 0.6 + 0.2);
  float2 q = (fract(g) - c) * cell;
  float tw = pow(max(sin(time * speed + r * 60.0), 0.0), 6.0);
  float cross = exp(-abs(q.x) * 1.2) * exp(-abs(q.y) * 0.25) + exp(-abs(q.y) * 1.2) * exp(-abs(q.x) * 0.25);
  return step(1.0 - density, r) * cross * tw;
}

float2 spinLight(float seconds) {
  return float2(cos(time * TAU / seconds), sin(time * TAU / seconds));
}
`;

/** Antepone el preámbulo de las láminas y las piezas compartidas al cuerpo de un sombreador de nivel. */
export const tierShader = (body: string): string => NOISE + COMMON + body;
