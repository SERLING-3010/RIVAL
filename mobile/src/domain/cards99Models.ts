// Cartas 99: espejo de lo que devuelve GET /api/v1/users/{id}/cartas99.

export type Position99 = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Goal99 {
  title: string;
  current: number;
  target: number;
  done: boolean;
}

export interface Card99 {
  code: string;
  title: string;
  position: Position99;
  eligible: boolean; // false: es de otra posición y no se entrega
  earned_at: string | null;
  goals: Goal99[];
}

export interface Cards99Page {
  unlocked_at: string | null;
  min_media: number;
  cards: Card99[];
}

export const POSITION_LABEL: Record<Position99, string> = {
  GK: 'Arqueros',
  DEF: 'Defensas',
  MID: 'Medios',
  FWD: 'Delanteros',
};

const ORDER: Position99[] = ['GK', 'DEF', 'MID', 'FWD'];

export interface Group99 {
  position: Position99;
  label: string;
  cards: Card99[];
}

/** Las cartas en cuatro grupos fijos (arqueros, defensas, medios, delanteros), en su orden original. */
export function groupByPosition(cards: Card99[]): Group99[] {
  return ORDER.map((position) => ({
    position,
    label: POSITION_LABEL[position],
    cards: cards.filter((c) => c.position === position),
  }));
}

export const goalsDone = (card: Card99): number => card.goals.filter((g) => g.done).length;
