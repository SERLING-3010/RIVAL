// Cartas de hazaña (Sprint 31): se ganan una vez y suben los seis atributos (+1 o +2, tope +10).

export interface FeatCard {
  code: string;
  bonus: number;
  goal: string; // el objetivo, en texto
  current: number;
  target: number;
  earned_at: string | null;
}

export const FEAT_NAME: Record<string, string> = {
  MANIATICO: 'Maniático del Fútbol',
  PEAK: 'Peak',
  RACHA_FUEGO: 'Racha de Fuego',
  DOBLETE_SERIE: 'Doblete en Serie',
  CAZADOR: 'Cazador',
  TRES_DE_TRES: 'Tres de Tres',
  REPERTORIO: 'Repertorio',
  CABEZA_ORO: 'Cabeza de Oro',
  PIERNA_MAESTRA: 'Pierna Maestra',
  DECISIVO: 'Decisivo',
  CEREBRO: 'Cerebro',
  GOLEADOR_COPA: 'Goleador de Copa',
  MURALLA: 'Muralla',
  CERROJO: 'Cerrojo',
  INQUEBRANTABLE: 'Inquebrantable',
  CANDADO: 'Candado',
  MINIMO_JUSTO: 'Mínimo Justo',
  ULTIMO_HOMBRE: 'Último Hombre',
  MANOS_HIERRO: 'Manos de Hierro',
  DEFENSA_GOLEADOR: 'Defensa Goleador',
  ARQUERO_GOLEADOR: 'Arquero Goleador',
  VALLA_CENTENARIA: 'Valla Centenaria',
  GUARDIAN_COPA: 'Guardián de Copa',
  DEFENSA_TEMPORADA: 'Defensa de Temporada',
  HIERRO: 'Hierro',
  INVICTO: 'Invicto',
  GANADOR_SERIAL: 'Ganador Serial',
  PUNTUAL: 'Puntual',
  FIGURA: 'Figura Indiscutible',
  CAMPEON_TOTAL: 'Campeón Total',
};

export const MAX_FEAT_BONUS = 10;

export const featName = (code: string): string => FEAT_NAME[code] ?? code;

/** Ganadas primero (la más reciente arriba); después las que van más avanzadas. */
export function sortFeats(feats: FeatCard[]): FeatCard[] {
  const share = (f: FeatCard) => (f.target ? f.current / f.target : 0);
  return [...feats].sort((a, b) => {
    if (a.earned_at && b.earned_at) return b.earned_at.localeCompare(a.earned_at);
    if (a.earned_at || b.earned_at) return a.earned_at ? -1 : 1;
    return share(b) - share(a);
  });
}

/** "3 de 5" o "Ganada". */
export function featStatus(f: FeatCard): string {
  return f.earned_at ? 'Ganada' : `${f.current} de ${f.target}`;
}

/** "Ventaja +4 de +10". */
export function bonusText(total: number): string {
  return `Ventaja +${total} de +${MAX_FEAT_BONUS}`;
}
