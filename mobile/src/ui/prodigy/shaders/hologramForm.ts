// Figura proyectada del poder «Holograma», compartida por fondo y partículas (diseño original).
// Distancia a un dibujo de líneas, centrado en el origen y simétrico en x:
// - Héroe (form 0): dos alas de luz (borde de ataque y dos filas de plumas) y una espada vertical.
// - Villano (form 1): cuernos curvos con borde aserrado, corona dentada, ojos rasgados y tres
//   garras por lado.
// La forma se deduce del color principal (verde → Héroe, rojo → Villano): no hace falta otro uniforme.

export const HOLO_FORM = `
float seg(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Cápsula que cambia de radio de a (ra) a b (rb).
float cap(float2 p, float2 a, float2 b, float ra, float rb) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

float angel(float2 p) {
  float2 q = float2(abs(p.x), p.y);
  float d = min(min(seg(q, float2(0.035, -0.08), float2(0.13, -0.2)), seg(q, float2(0.13, -0.2), float2(0.25, -0.27))),
    seg(q, float2(0.25, -0.27), float2(0.33, -0.22)));
  for (int i = 0; i < 6; i++) {
    float t = float(i) / 5.0;
    float2 root = mix(float2(0.06, -0.1), float2(0.3, -0.24), t);
    float2 tip = root + normalize(float2(0.15 + 0.5 * t, 1.0)) * (0.1 + 0.12 * t);
    d = min(d, abs(cap(q, root, tip, 0.005, 0.016)));
    d = min(d, seg(q, root, tip) + 0.003);
    float2 r2 = root + float2(-0.01, 0.035);
    d = min(d, abs(cap(q, r2, r2 + (tip - root) * 0.5, 0.004, 0.011)));
  }
  // Espada: hoja afilada con acanaladura, guarda, empuñadura y pomo.
  d = min(d, abs(cap(p, float2(0.0, 0.05), float2(0.0, -0.33), 0.016, 0.003)));
  d = min(d, seg(p, float2(0.0, 0.03), float2(0.0, -0.27)) + 0.002);
  d = min(d, abs(cap(p, float2(-0.07, 0.06), float2(0.07, 0.06), 0.007, 0.007)));
  d = min(d, seg(p, float2(0.0, 0.07), float2(0.0, 0.12)));
  return min(d, abs(length(p - float2(0.0, 0.132)) - 0.012));
}

float demon(float2 p) {
  float2 q = float2(abs(p.x), p.y);
  float horn = min(min(cap(q, float2(0.05, -0.12), float2(0.14, -0.17), 0.026, 0.02),
    cap(q, float2(0.14, -0.17), float2(0.21, -0.26), 0.02, 0.012)),
    min(cap(q, float2(0.21, -0.26), float2(0.22, -0.37), 0.012, 0.006),
    cap(q, float2(0.22, -0.37), float2(0.17, -0.43), 0.006, 0.0)));
  float teeth = 0.004 * (abs(fract(q.y * 45.0) * 2.0 - 1.0) - 0.5);
  float d = abs(horn + teeth);
  float crown = abs(q.y - (-0.1 - 0.025 * abs(fract(q.x * 25.0) * 2.0 - 1.0)));
  d = min(d, crown + step(0.07, q.x));
  d = min(d, seg(q, float2(0.02, -0.05), float2(0.055, -0.068)));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float2 k0 = float2(0.12 + fi * 0.06, fi * 0.02);
    float2 k1 = k0 + float2(0.02, 0.08);
    float2 k2 = k1 + float2(-0.04, 0.06);
    d = min(d, abs(min(cap(q, k0, k1, 0.014, 0.009), cap(q, k1, k2, 0.009, 0.0))));
  }
  return d;
}

float construct(float2 p, float form) {
  return form > 0.5 ? demon(p) : angel(p);
}

// Brillo de una línea de luz a distancia d: núcleo nítido y dos halos.
float holoLine(float d) {
  return (1.0 - smoothstep(0.0015, 0.0035, d)) * 1.1 + exp(-d * 70.0) * 0.55 + exp(-d * 18.0) * 0.15;
}
`;
