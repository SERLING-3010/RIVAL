// Funciones SkSL comunes de los sombreadores del prototipo: hash, ruido de valor y fbm de 4 octavas.
// No declara uniformes de color: cada sombreador declara exactamente los que recibe.

export const COMMON = `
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
`;

/** Uniformes compartidos por las capas animadas de la carta (en este orden). */
export const CARD_UNIFORMS = `
uniform float time;
uniform float2 resolution;
uniform float2 tilt;
uniform float ignite;
`;
