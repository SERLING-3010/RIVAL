// Jugadores por lado (Sprint 35): por defecto el de la modalidad del equipo, o el que elijan (3 vs 3…).

export const MIN_PER_SIDE = 2;
export const MAX_PER_SIDE = 11;
export const OTHER = 'OTHER';

export const PER_SIDE_CHOICES = [
  { value: '', label: 'Según mi equipo' },
  { value: '5', label: '5 vs 5' },
  { value: '7', label: '7 vs 7' },
  { value: '9', label: '9 vs 9' },
  { value: '11', label: '11 vs 11' },
  { value: OTHER, label: 'Otro' },
];

/** "7 vs 7", o null si se usa el de la modalidad. */
export function perSideLabel(players: number | null | undefined): string | null {
  return players ? `${players} vs ${players}` : null;
}

/** El número elegido; null = el de la modalidad; o un error en palabras simples. */
export function perSideValue(choice: string, custom: string): { value: number | null } | { error: string } {
  if (choice === '') return { value: null };
  const text = choice === OTHER ? custom.trim() : choice;
  const n = /^\d{1,2}$/.test(text) ? Number(text) : NaN;
  if (!(n >= MIN_PER_SIDE && n <= MAX_PER_SIDE)) {
    return {
      error: `Los jugadores por lado van de ${MIN_PER_SIDE} a ${MAX_PER_SIDE} (por ejemplo, 3 vs 3).`,
    };
  }
  return { value: n };
}
