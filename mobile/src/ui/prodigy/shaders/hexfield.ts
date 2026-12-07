// Campo de columnas hexagonales del poder «Hormigón», compartido por fondo y partículas.
// Rejilla de hexágonos con puntas arriba y abajo en «unidades de rejilla» (1 = ancho de una
// celda = HEX_S unidades de carta). Cada columna sube y baja como una ola con su propia fase; las
// «golpeadoras» (≈ 28 %) además se disparan hacia arriba cada 3 s y luego bajan despacio.
// Requiere `time` y `hash` (COMMON) antes.

export const HEX_FIELD = `
const float HEX_S = 0.07;
const float HEX_K = 0.9;

// Ajusta un punto a la red exacta: así el hash de la celda es idéntico en todos sus píxeles.
float2 hexSnap(float2 c) {
  return float2(floor(c.x * 2.0 + 0.5) * 0.5, floor(c.y * 1.1547005 + 0.5) * 0.8660254);
}

// Centro (en unidades de rejilla) del hexágono que contiene g.
float2 hexCenter(float2 g) {
  float2 r = float2(1.0, 1.7320508);
  float2 h = r * 0.5;
  float2 a = mod(g, r) - h;
  float2 b = mod(g - h, r) - h;
  return hexSnap(dot(a, a) < dot(b, b) ? g - a : g - b);
}

// Mitad de la altura del hexágono (reducido por la junta) a la distancia x del centro; < 0 fuera.
float hexHalf(float x) {
  float ax = abs(x);
  return ax <= HEX_K * 0.5 ? (HEX_K - ax) * 0.57735 : -1.0;
}

// Desplazamiento a la celda k: 0 = la propia, 1–6 = vecinas.
float2 hexNeighbor(int k) {
  return k == 0 ? float2(0.0) : k == 1 ? float2(1.0, 0.0) : k == 2 ? float2(-1.0, 0.0)
    : k == 3 ? float2(0.5, 0.8660254) : k == 4 ? float2(-0.5, 0.8660254)
    : k == 5 ? float2(0.5, -0.8660254) : float2(-0.5, -0.8660254);
}

float slammer(float2 id) {
  return step(0.72, hash(id + 9.4));
}

// Segundos desde el último golpe de la columna (el golpe llega 0,09 s después de empezar a subir).
float sinceSlam(float2 id) {
  return fract(time / 3.0 + hash(id + 3.1) * 7.0) * 3.0 - 0.09;
}

float columnHeight(float2 id) {
  float wave = 0.5 + 0.5 * sin(time * 1.2 - dot(id, float2(0.55, 0.9)) * 0.8 + hash(id) * 1.5);
  float ph = fract(time / 3.0 + hash(id + 3.1) * 7.0);
  float slam = smoothstep(0.0, 0.03, ph) * (1.0 - smoothstep(0.15, 0.9, ph));
  return 0.12 + 0.28 * wave + 0.45 * slam * slammer(id);
}
`;
