// Tarjeta «Próximo partido» de Inicio (Sprint 40): la carga y abre el contrato del partido.

import { useLoader } from '../controllers/useLoader';
import type { Navigator } from '../controllers/useNavigator';
import type { NextMatch } from '../domain/nextMatchModels';
import { liveApi } from '../services/liveApi';
import { NextMatchCard } from '../ui/components/NextMatchCard';

export function NextMatchSlot({ token, navigator }: { token: string; navigator: Navigator }) {
  const { state } = useLoader<NextMatch | null>(() => liveApi.nextMatch(token), (m) => m === null, '', token);
  if (state.kind !== 'success' || state.data === null) return null; // sin partido próximo, no ocupa espacio
  return (
    <NextMatchCard match={state.data} onOpen={(contractId) => navigator.push({ name: 'contract', contractId })} />
  );
}
