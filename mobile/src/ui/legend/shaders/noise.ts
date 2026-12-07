// Preámbulo común de los ocho sombreadores de leyenda (SkSL).
// Declara los uniformes de la convención (../uniforms) en su orden y un ruido de valor 2D:
// hash → noise (interpolación suave) → fbm de 4 octavas. Cada sombreador lo antepone a su main.
// Uso: `const SKSL = shader(\`half4 main(float2 xy) { ... }\`)`.

export const NOISE = `
uniform float time;
uniform float2 resolution;
uniform half4 c0;
uniform half4 c1;
uniform half4 c2;

const float TAU = 6.2831853;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + float2(1.0, 0.0));
  float c = hash(i + float2(0.0, 1.0));
  float d = hash(i + float2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(float2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = p * 2.03 + float2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

float2 rotate(float2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return float2(c * p.x - s * p.y, s * p.x + c * p.y);
}
`;

/** Antepone el preámbulo (uniformes + ruido) al cuerpo de un sombreador. */
export const shader = (body: string): string => NOISE + body;
