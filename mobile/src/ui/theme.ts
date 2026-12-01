// Tokens de diseño: paleta «Neón de día», sacada del ícono (decisión del dueño, 30/11/2026).
// Fondo blanco; el verde neón solo como relleno (con texto oscuro), porque sobre blanco no se lee
// como texto (2,0:1). Para texto, enlaces y bordes de selección va `link`, el verde profundo (5,4:1).

export const colors = {
  background: '#FFFFFF',
  surface: '#F3FAF5', // hoja: tarjetas
  border: '#D5E8DC',
  text: '#0E2A1C', // pasto de noche, 15,4:1
  textMuted: '#4B6356', // niebla, 6,5:1
  accent: '#2BD46B', // verde neón: botón principal y lo que te toca a ti
  accentText: '#030605', // texto sobre el neón, 10,4:1
  link: '#0F7A3B', // verde texto: enlaces, íconos y selección
  night: '#0E2A1C', // cabeceras oscuras
  mint: '#7BE8A4', // solo sobre oscuro
  success: '#0F7A3B',
  warning: '#B45309',
  danger: '#B91C1C',
  disabled: '#A9BDB1',
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 12 } as const;

export const font = {
  title: 24,
  heading: 18,
  body: 16,
  small: 14,
} as const;

// Objetivo táctil mínimo recomendado para accesibilidad.
export const MIN_TOUCH = 44;
