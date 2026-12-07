// Aspecto de cada Carta 99: colores del carboncillo (c0) y del marco (c2). Sin React ni imágenes.

export type LookPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Card99Look {
  title: string;
  position: LookPosition;
  c0: string; // fondo de carboncillo
  c2: string; // luz del marco
}

const L = (title: string, position: LookPosition, c0: string, c2: string): Card99Look => ({
  title, position, c0, c2,
});

export const CARD99_LOOK: Record<string, Card99Look> = {
  C99_AJEDRECISTA: L('El Ajedrecista', 'MID', '#0E0E12', '#B9A27A'),
  C99_ALIEN: L('El Alien', 'FWD', '#08001A', '#7CFF5A'),
  C99_ANDROIDE: L('El Androide', 'FWD', '#0A0F14', '#FF2E4D'),
  C99_ANGEL: L('El Ángel', 'GK', '#1D1640', '#FFD27A'),
  C99_ARQUITECTO: L('El Arquitecto', 'MID', '#0A2A5C', '#7FC4FF'),
  C99_CABRA: L('La Cabra', 'FWD', '#1A0F02', '#FFE08A'),
  C99_CANON: L('El Cañón', 'DEF', '#101010', '#FF7A2E'),
  C99_COLIBRI: L('El Colibrí', 'MID', '#022A1E', '#FF4FA3'),
  C99_COLOSO: L('El Coloso', 'DEF', '#1E1D1A', '#E4E1DA'),
  C99_FARAON: L('El Faraón', 'FWD', '#0A1F5C', '#F2CF5B'),
  C99_FRANCOTIRADOR: L('El Francotirador', 'MID', '#02160A', '#FF3B3B'),
  C99_GIGANTE: L('El Gigante', 'GK', '#1B1E22', '#FFB547'),
  C99_GLADIADOR: L('El Gladiador', 'DEF', '#2A1208', '#C8452B'),
  C99_LEON: L('El León', 'DEF', '#3A2204', '#FFD36B'),
  C99_LOBO: L('El Lobo', 'FWD', '#050A1A', '#F5F1DC'),
  C99_MAGO: L('El Mago', 'FWD', '#0B0726', '#FFE27A'),
  C99_METRONOMO: L('El Metrónomo', 'MID', '#2A140A', '#E7C58C'),
  C99_PULPO: L('El Pulpo', 'GK', '#031A2E', '#E9FBFF'),
  C99_RINOCERONTE: L('El Rinoceronte', 'FWD', '#2B1E14', '#F0D9B5'),
  C99_TORTUGA: L('La Tortuga Guerrera', 'FWD', '#062218', '#F0C24B'),
};

export const DEFAULT_LOOK: Omit<Card99Look, 'title' | 'position'> = {
  c0: '#0A0A12', c2: '#F7D774',
};

export const lookFor = (code: string): Card99Look | null =>
  Object.prototype.hasOwnProperty.call(CARD99_LOOK, code) ? CARD99_LOOK[code] ?? null : null;
