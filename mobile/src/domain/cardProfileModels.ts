// Crea tu ficha (Sprint 32): lo que se pide al empezar para armar la lámina del jugador o del DT.

import type { UserRole } from './models.ts';

export interface CardProfilePayload {
  position?: string;
  foot?: string;
  nickname?: string;
  formation?: string;
  style?: string;
}

export const POSITION_CHOICES = [
  { value: 'ARQ', label: 'Arquero' },
  { value: 'DEF', label: 'Defensa' },
  { value: 'MED', label: 'Mediocampista' },
  { value: 'DEL', label: 'Delantero' },
];

export const FOOT_CHOICES = [
  { value: 'RIGHT', label: 'Derecho' },
  { value: 'LEFT', label: 'Izquierdo' },
  { value: 'BOTH', label: 'Ambos' },
];

export const FORMATION_CHOICES = [
  '2-2',
  '1-2-1',
  '2-3-1',
  '3-2-1',
  '3-3',
  '3-3-1',
  '4-4-2',
  '4-3-3',
  '3-5-2',
].map((f) => ({ value: f, label: f }));

export const STYLE_CHOICES = [
  { value: 'ATTACKING', label: 'Ofensivo' },
  { value: 'BALANCED', label: 'Equilibrado' },
  { value: 'DEFENSIVE', label: 'Defensivo' },
  { value: 'COUNTER', label: 'Contragolpe' },
  { value: 'POSSESSION', label: 'Posesión' },
];

const NICKNAME = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]{1,15}$/;

/** El payload listo para enviar, o el primer error en palabras simples. */
export function buildCardProfile(
  roles: UserRole[],
  form: CardProfilePayload,
): { payload: CardProfilePayload } | { error: string } {
  const payload: CardProfilePayload = {};
  if (roles.includes('PLAYER')) {
    if (!form.position) return { error: 'Elige tu posición.' };
    if (!form.foot) return { error: 'Elige tu pie hábil.' };
    const nickname = (form.nickname ?? '').trim();
    if (nickname && !NICKNAME.test(nickname)) return { error: 'El apodo tiene de 2 a 16 letras.' };
    Object.assign(payload, { position: form.position, foot: form.foot, nickname: nickname || undefined });
  }
  if (roles.includes('COACH')) {
    if (!form.formation) return { error: 'Elige tu formación preferida.' };
    if (!form.style) return { error: 'Elige tu estilo de juego.' };
    Object.assign(payload, { formation: form.formation, style: form.style });
  }
  return { payload };
}
