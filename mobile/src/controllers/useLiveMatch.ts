// Partido en vivo (Sprint 39): consulta periódica del estado y acciones del planillero. Cada acción devuelve el
// estado completo; `receivedAt` guarda cuándo llegó, para que el reloj corrija la hora del teléfono.

import { useCallback, useEffect, useRef, useState } from 'react';

import { errorToViewState } from '../domain/appError';
import type { LiveMatch, LiveMode } from '../domain/liveModels';
import { goalRef } from '../domain/livePrefill';
import type { ViewState } from '../domain/viewState';
import { liveApi } from '../services/liveApi';
import type { Action } from './useAction';
import { useAction } from './useAction';

export const LIVE_POLL_MS = 4000;

export interface LiveMatchController {
  state: ViewState<LiveMatch | null>;
  receivedAt: number;
  action: Action;
  handleStart: (mode: LiveMode) => Promise<void>;
  handleHalfTime: () => Promise<void>;
  handleSecondHalf: () => Promise<void>;
  handleEnd: () => Promise<void>;
  handleAddGoal: (teamId: number, scorerId: number | null, kind: string | null) => Promise<void>;
  handleRemoveGoal: (goalId: number) => Promise<void>;
  handleReload: () => void;
}

export function useLiveMatch(token: string, contractId: number, pollMs = LIVE_POLL_MS): LiveMatchController {
  const [state, setState] = useState<ViewState<LiveMatch | null>>({ kind: 'loading' });
  const [receivedAt, setReceivedAt] = useState(Date.now());
  const action = useAction();
  const loaded = useRef(false);
  const alive = useRef(true);
  const refs = useRef(new Map<string, string>()); // gol en camino: el reenvío usa la misma referencia

  const accept = useCallback((data: LiveMatch | null) => {
    if (!alive.current) return;
    loaded.current = true;
    setReceivedAt(Date.now());
    setState({ kind: 'success', data });
  }, []);

  const refresh = useCallback(async () => {
    try {
      accept(await liveApi.get(token, contractId));
    } catch (e: unknown) {
      if (alive.current && !loaded.current) setState(errorToViewState<LiveMatch | null>(e)); // ya cargado: reintenta
    }
  }, [accept, contractId, token]);

  useEffect(() => {
    alive.current = true;
    void refresh();
    const timer = setInterval(() => void refresh(), pollMs);
    return () => {
      alive.current = false;
      clearInterval(timer);
    };
  }, [pollMs, refresh]);

  const send = useCallback(
    (call: () => Promise<LiveMatch>, done: string) => action.run(async () => accept(await call()), done),
    [accept, action],
  );

  return {
    state,
    receivedAt,
    action,
    handleStart: (mode) => send(() => liveApi.start(token, contractId, mode), 'Partido iniciado.'),
    handleHalfTime: () => send(() => liveApi.halfTime(token, contractId), 'Entretiempo.'),
    handleSecondHalf: () => send(() => liveApi.secondHalf(token, contractId), 'Empezó el segundo tiempo.'),
    handleEnd: () => send(() => liveApi.end(token, contractId), 'Partido terminado. Cada equipo confirma el marcador.'),
    handleAddGoal: (teamId, scorerId, kind) => {
      const key = `${teamId}|${scorerId ?? '-'}|${kind ?? '-'}`;
      const ref = goalRef(refs.current, key, () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      return send(async () => {
        const fresh = await liveApi.addGoal(token, contractId, teamId, scorerId, kind, ref);
        refs.current.delete(key); // llegó: el próximo gol igual es otro gol
        return fresh;
      }, 'Gol anotado.');
    },
    handleRemoveGoal: (goalId) => send(() => liveApi.removeGoal(token, goalId), 'Gol anulado.'),
    handleReload: () => void refresh(),
  };
}
