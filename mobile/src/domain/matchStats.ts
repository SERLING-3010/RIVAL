// Asistencias, atajadas y penales atajados de la planilla. Espejo de las reglas del backend.

export interface StatsForm {
  assists: string;
  saves: string;
  penaltiesSaved: string;
}

export interface PlayerStats {
  assists: number;
  saves: number;
  penalties_saved: number;
}

export type StatsResult =
  | { ok: true; stats: Record<number, PlayerStats> }
  | { ok: false; error: string };

export const NO_STATS: PlayerStats = { assists: 0, saves: 0, penalties_saved: 0 };

/** Texto vacío = 0. Devuelve null si no es un entero entre 0 y max. */
function count(text: string | undefined, max: number): number | null {
  const clean = (text ?? '').trim() || '0';
  if (!/^\d{1,3}$/.test(clean)) return null;
  const value = Number(clean);
  return value <= max ? value : null;
}

/** goals: goles ya validados por jugador. goalkeeper: id del arquero (o null). */
export function validateStats(
  played: number[],
  forms: Record<number, StatsForm>,
  goals: Record<number, number>,
  teamScore: number,
  goalkeeper: number | null,
): StatsResult {
  const stats: Record<number, PlayerStats> = {};
  let totalAssists = 0;
  for (const id of played) {
    const form = forms[id];
    const assists = count(form?.assists, 999);
    if (assists === null) return { ok: false, error: 'Las asistencias son un número de 0 a 999.' };
    const saves = count(form?.saves, 60);
    if (saves === null) return { ok: false, error: 'Las atajadas son un número de 0 a 60.' };
    const penalties = count(form?.penaltiesSaved, 10);
    if (penalties === null) return { ok: false, error: 'Los penales atajados son un número de 0 a 10.' };
    if ((saves > 0 || penalties > 0) && id !== goalkeeper) {
      return { ok: false, error: 'Solo el arquero puede tener atajadas.' };
    }
    if (assists > teamScore - (goals[id] ?? 0)) {
      return { ok: false, error: 'Hay más asistencias que goles de tus compañeros.' };
    }
    totalAssists += assists;
    stats[id] = { assists, saves, penalties_saved: penalties };
  }
  if (totalAssists > teamScore) {
    return { ok: false, error: 'Hay más asistencias que goles de tus compañeros.' };
  }
  return { ok: true, stats };
}

/** Borra atajadas y penales atajados de un jugador (deja de ser el arquero). */
export function withoutKeeperStats(
  forms: Record<number, StatsForm>,
  userId: number | null,
): Record<number, StatsForm> {
  const form = userId === null ? undefined : forms[userId];
  if (userId === null || !form) return forms;
  return { ...forms, [userId]: { ...form, saves: '', penaltiesSaved: '' } };
}
