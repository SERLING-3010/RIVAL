// Planilla del partido: quién jugó y cuántos goles hizo cada uno (solo con resultado confirmado).

import { useCallback, useState } from 'react';

import type { GoalKind } from '../domain/goalKinds';
import { addKind, removeKindAt } from '../domain/goalKinds';
import { lineupSeed } from '../domain/livePrefill';
import { lineupFromForm } from '../domain/managerRules';
import type { StatsForm } from '../domain/matchStats';
import { withoutKeeperStats } from '../domain/matchStats';
import { managerApi } from '../services/managerApi';
import type { Action } from './useAction';
import { useAction } from './useAction';

export interface LineupController {
  played: number[];
  goals: Record<number, string>;
  kinds: Record<number, GoalKind[]>; // goles con tipo, por jugador (Sprint 23)
  stats: Record<number, StatsForm>;
  goalkeeper: number | null;
  error: string | null;
  action: Action;
  handleToggle: (userId: number) => void;
  handleGoals: (userId: number, text: string) => void;
  handleAddKind: (userId: number, kind: GoalKind) => void;
  handleRemoveKind: (userId: number, index: number) => void;
  handleStat: (userId: number, field: keyof StatsForm, text: string) => void;
  handleGoalkeeper: (userId: number) => void;
  handleSubmit: () => Promise<void>;
}

export function useLineup(
  token: string,
  contractId: number,
  teamScore: number,
  onDone: () => void,
  suggested?: Record<number, number>, // Sprint 39: goles del partido en vivo
): LineupController {
  const [played, setPlayed] = useState<number[]>(() => lineupSeed(suggested).played);
  const [goals, setGoals] = useState<Record<number, string>>(() => lineupSeed(suggested).goals);
  const [kinds, setKinds] = useState<Record<number, GoalKind[]>>({});
  const [stats, setStats] = useState<Record<number, StatsForm>>({});
  const [goalkeeper, setGoalkeeper] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const action = useAction();
  const handleToggle = useCallback(
    (userId: number) => {
      setPlayed((p) => (p.includes(userId) ? p.filter((id) => id !== userId) : [...p, userId]));
      if (goalkeeper === userId) {
        setGoalkeeper(null);
        setStats((s) => withoutKeeperStats(s, userId));
      }
      setError(null);
    },
    [goalkeeper],
  );
  const handleGoals = useCallback((userId: number, text: string) => {
    setGoals((g) => ({ ...g, [userId]: text }));
    setError(null);
  }, []);
  const handleStat = useCallback((userId: number, field: keyof StatsForm, text: string) => {
    setStats((s) => ({
      ...s,
      [userId]: { assists: '', saves: '', penaltiesSaved: '', ...s[userId], [field]: text },
    }));
    setError(null);
  }, []);
  const handleGoalkeeper = useCallback(
    (userId: number) => {
      setStats((s) => withoutKeeperStats(s, goalkeeper));
      setGoalkeeper(goalkeeper === userId ? null : userId);
      setError(null);
    },
    [goalkeeper],
  );
  const handleAddKind = useCallback(
    (userId: number, kind: GoalKind) => {
      const scored = Number((goals[userId] ?? '').trim() || '0') || 0;
      setKinds((k) => ({ ...k, [userId]: addKind(k[userId] ?? [], kind, scored) }));
    },
    [goals],
  );
  const handleRemoveKind = useCallback((userId: number, index: number) => {
    setKinds((k) => ({ ...k, [userId]: removeKindAt(k[userId] ?? [], index) }));
  }, []);
  const handleSubmit = useCallback(async () => {
    const result = lineupFromForm(played, goals, teamScore, kinds, stats, goalkeeper);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await action.run(
      () => managerApi.lineup(token, contractId, result.players),
      'Planilla guardada. Los goles con tipo, las asistencias y las atajadas esperan la confirmación del rival.',
      onDone,
    );
  }, [action, contractId, goalkeeper, goals, kinds, onDone, played, stats, teamScore, token]);
  return {
    played,
    goals,
    kinds,
    stats,
    goalkeeper,
    error,
    action,
    handleToggle,
    handleGoals,
    handleAddKind,
    handleRemoveKind,
    handleStat,
    handleGoalkeeper,
    handleSubmit,
  };
}
