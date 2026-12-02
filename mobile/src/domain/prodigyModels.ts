// Prodigios: siete cartas con karma Héroe/Villano (espejo de lo que devuelve GET /users/{id}/prodigios).

/** Clave de cada poder; la usa la ui para elegir sombreadores y colores. */
export type PowerKey = 'voltaje' | 'escarcha' | 'brasa' | 'ceniza' | 'neon' | 'hormigon' | 'holograma';

export type ProdigyCode =
  | 'PRODIGIO_VOLTAJE'
  | 'PRODIGIO_ESCARCHA'
  | 'PRODIGIO_BRASA'
  | 'PRODIGIO_CENIZA'
  | 'PRODIGIO_NEON'
  | 'PRODIGIO_HORMIGON'
  | 'PRODIGIO_HOLOGRAMA';

export interface ProdigyGoal {
  title: string;
  live: boolean; // solo cuenta en partidos en vivo
  current: number;
  target: number;
  done: boolean;
}

export interface Prodigy {
  code: ProdigyCode;
  title: string;
  min_media: number; // media mínima al completar el desafío 15
  earned_at: string | null;
  goals: ProdigyGoal[];
  earned_side?: KarmaSide | null; // karma con que se ganó
}

/** Prodigio ganado, como viene en la ficha: lo necesario para revelarlo. */
export interface EarnedProdigy {
  code: ProdigyCode;
  title: string;
  earned_at: string;
  earned_side: KarmaSide | null; // karma con que se ganó; sin dato en las anteriores al aviso
}

/** Lado del karma: decide el color de las cartas (único tipo de karma de la app). */
export type KarmaSide = 'HEROE' | 'VILLANO';

/** Puntos de cada lado en los últimos 30 partidos y el lado vigente. */
export interface Karma {
  hero: number;
  villain: number;
  side: KarmaSide;
}

export interface ProdigyPage {
  karma: Karma;
  cards: Prodigy[];
}

export const PRODIGY_POWER: Record<ProdigyCode, PowerKey> = {
  PRODIGIO_VOLTAJE: 'voltaje',
  PRODIGIO_ESCARCHA: 'escarcha',
  PRODIGIO_BRASA: 'brasa',
  PRODIGIO_CENIZA: 'ceniza',
  PRODIGIO_NEON: 'neon',
  PRODIGIO_HORMIGON: 'hormigon',
  PRODIGIO_HOLOGRAMA: 'holograma',
};

export const prodigyProgress = (p: Prodigy): { done: number; total: number } => ({
  done: p.goals.filter((g) => g.done).length,
  total: p.goals.length,
});
