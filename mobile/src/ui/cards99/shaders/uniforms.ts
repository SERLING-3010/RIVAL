// Uniformes comunes de los sombreadores de las Cartas 99.
// Son los de CARD_UNIFORMS de las Prodigio menos `ignite`: la Carta 99 no tiene revelación que
// encienda sus capas, y Skia exige un valor para cada uniforme declarado.

export const CARD99_UNIFORMS = `
uniform float time;
uniform float2 resolution;
uniform float2 tilt;
`;
