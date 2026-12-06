// Aspecto de cada Carta 99: colores del marco y motivo de partículas. Sin React ni imágenes.

export type Motif = 'BRASAS' | 'POLVO' | 'CHISPAS' | 'BURBUJAS' | 'NIEBLA';
export type LookPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Card99Look {
  title: string;
  position: LookPosition;
  c0: string; // profundo
  c1: string; // principal
  c2: string; // luz
  motif: Motif;
}

const L = (title: string, position: LookPosition, c0: string, c1: string, c2: string, motif: Motif): Card99Look => ({
  title, position, c0, c1, c2, motif,
});

export const CARD99_LOOK: Record<string, Card99Look> = {
  C99_AJEDRECISTA: L('El Ajedrecista', 'MID', '#0E0E12', '#3A3A46', '#B9A27A', 'NIEBLA'),
  C99_ALIEN: L('El Alien', 'FWD', '#08001A', '#2A0B4F', '#7CFF5A', 'NIEBLA'),
  C99_ANDROIDE: L('El Androide', 'FWD', '#0A0F14', '#2C3E50', '#FF2E4D', 'CHISPAS'),
  C99_ANGEL: L('El Ángel', 'GK', '#1D1640', '#8A5FA8', '#FFD27A', 'POLVO'),
  C99_ARQUITECTO: L('El Arquitecto', 'MID', '#0A2A5C', '#1450A3', '#7FC4FF', 'CHISPAS'),
  C99_CABRA: L('La Cabra', 'FWD', '#1A0F02', '#B8860B', '#FFE08A', 'POLVO'),
  C99_CANON: L('El Cañón', 'DEF', '#101010', '#5B2A12', '#FF7A2E', 'BRASAS'),
  C99_COLIBRI: L('El Colibrí', 'MID', '#022A1E', '#0F7A52', '#FF4FA3', 'POLVO'),
  C99_COLOSO: L('El Coloso', 'DEF', '#E4E1DA', '#9C988F', '#B08D4A', 'POLVO'),
  C99_FARAON: L('El Faraón', 'FWD', '#0A1F5C', '#1B3E9C', '#F2CF5B', 'POLVO'),
  C99_FRANCOTIRADOR: L('El Francotirador', 'MID', '#02160A', '#0B4020', '#FF3B3B', 'CHISPAS'),
  C99_GIGANTE: L('El Gigante', 'GK', '#1B1E22', '#4A4F57', '#FFB547', 'POLVO'),
  C99_GLADIADOR: L('El Gladiador', 'DEF', '#2A1208', '#8A3B12', '#C8452B', 'BRASAS'),
  C99_LEON: L('El León', 'DEF', '#3A2204', '#C7861C', '#FFD36B', 'BRASAS'),
  C99_LOBO: L('El Lobo', 'FWD', '#050A1A', '#1C2D52', '#F5F1DC', 'POLVO'),
  C99_MAGO: L('El Mago', 'FWD', '#0B0726', '#3B1C7A', '#FFE27A', 'POLVO'),
  C99_METRONOMO: L('El Metrónomo', 'MID', '#2A140A', '#6B3A1C', '#E7C58C', 'POLVO'),
  C99_PULPO: L('El Pulpo', 'GK', '#031A2E', '#0B4F6C', '#E9FBFF', 'BURBUJAS'),
  C99_RINOCERONTE: L('El Rinoceronte', 'FWD', '#2B1E14', '#8A6A4A', '#F0D9B5', 'BRASAS'),
  C99_TORTUGA: L('La Tortuga Guerrera', 'FWD', '#062218', '#1F6B4A', '#F0C24B', 'NIEBLA'),
};

export const DEFAULT_LOOK: Omit<Card99Look, 'title' | 'position'> = {
  c0: '#0A0A12', c1: '#3A2A0A', c2: '#F7D774', motif: 'POLVO',
};

export const lookFor = (code: string): Card99Look | null =>
  Object.prototype.hasOwnProperty.call(CARD99_LOOK, code) ? CARD99_LOOK[code] ?? null : null;
