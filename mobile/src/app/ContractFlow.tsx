// Composición de los Sprints 3 y 4: partidos pactados, contrato, propuesta de cambios y actividad.

import type { ActivityScope } from '../controllers/useActivity';
import { useActivity } from '../controllers/useActivity';
import { useContract, useContractProposal, useTeamContracts } from '../controllers/useContracts';
import { useGoalClaims } from '../controllers/useGoalClaims';
import { useStatClaims } from '../controllers/useStatClaims';
import type { Route } from '../controllers/useNavigator';
import { useLiveMatch } from '../controllers/useLiveMatch';
import { formFromTerms } from '../domain/contractForm';
import type { Contract } from '../domain/contractModels';
import { defaultLiveMode } from '../domain/liveModels';
import { goalsByScorer, suggestedScore } from '../domain/livePrefill';
import { LivePill } from '../ui/components/LivePill';
import { ActivityScreen } from '../ui/screens/ActivityScreen';
import { ContractScreen } from '../ui/screens/ContractScreen';
import { ContractsScreen } from '../ui/screens/ContractsScreen';
import { LiveMatchScreen } from '../ui/screens/LiveMatchScreen';
import { ProposeContractScreen } from '../ui/screens/ProposeContractScreen';
import { matchdayHandlers } from './matchdayHandlers';
import type { MatchCtx } from './MatchFlow';

export function Contracts({ token, navigator, teamId }: MatchCtx & { teamId: number }) {
  return (
    <ContractsScreen
      controller={useTeamContracts(token, teamId)}
      onOpen={(contractId) => navigator.push({ name: 'contract', contractId })}
      onBack={navigator.goBack}
    />
  );
}

const LIVE_PILL_POLL_MS = 15000; // la píldora se refresca más lento que la pantalla en vivo

export function ContractDetail({ token, navigator, contractId }: MatchCtx & { contractId: number }) {
  const controller = useContract(token, contractId);
  const liveState = useLiveMatch(token, contractId, LIVE_PILL_POLL_MS).state;
  const live = liveState.kind === 'success' ? liveState.data : null;
  const contract = controller.state.kind === 'success' ? controller.state.data : null;
  const openLive = (c: Contract) =>
    navigator.push({ name: 'live', contractId, host: { id: c.host.id, name: c.host.name },
      guest: { id: c.guest.id, name: c.guest.name }, canStart: c.is_staff && c.signed !== null,
      defaultMode: defaultLiveMode(c.host.modality_code) });
  const pill = contract ? (
    <LivePill live={live} canStart={contract.is_staff && contract.signed !== null} onPress={() => openLive(contract)} />
  ) : null;
  return (
    <ContractScreen
      controller={controller}
      live={{ pill, suggested: suggestedScore(live), phase: live?.phase ?? null }}
      goalClaims={useGoalClaims(token, contractId)}
      statClaims={useStatClaims(token, contractId)}
      onPropose={(contract) => navigator.push({ name: 'proposeContract', contract })}
      onBookVenue={(contract) => {
        const terms = (contract.signed ?? contract.current).terms;
        const match = {
          contractId: contract.id,
          kickoffAt: terms.kickoff_at,
          durationMinutes: terms.duration_minutes,
          sportCode: contract.host.sport_code,
        };
        navigator.push({ name: 'bookVenue', match, city: contract.host.city });
      }}
      matchday={matchdayHandlers(navigator)}
      onLineup={(contract) => {
        const host = contract.my_side === 'HOST';
        const score = (host ? contract.result?.host_score : contract.result?.guest_score) ?? 0;
        navigator.push({
          name: 'lineup',
          contractId: contract.id,
          teamId: host ? contract.host.id : contract.guest.id,
          teamScore: score,
          suggested: goalsByScorer(live, host ? contract.host.id : contract.guest.id),
        });
      }}
      onActivity={(id) =>
        navigator.push({ name: 'activity', scope: 'contracts', id, title: 'Actividad del partido' })
      }
      onBack={navigator.goBack}
    />
  );
}

export function ProposeContract({ token, navigator, contract }: MatchCtx & { contract: Contract }) {
  const controller = useContractProposal(
    token,
    contract,
    formFromTerms(contract.current.terms),
    navigator.goBack,
  );
  return (
    <ProposeContractScreen
      controller={controller}
      hostName={contract.host.name}
      guestName={contract.guest.name}
      onBack={navigator.goBack}
    />
  );
}

export function Activity({
  token,
  navigator,
  scope,
  id,
  title,
}: MatchCtx & { scope: ActivityScope; id: number; title: string }) {
  return (
    <ActivityScreen title={title} controller={useActivity(token, scope, id)} onBack={navigator.goBack} />
  );
}

export function LiveRoute({ token, navigator, route }: MatchCtx & { route: Extract<Route, { name: 'live' }> }) {
  return (
    <LiveMatchScreen
      controller={useLiveMatch(token, route.contractId)}
      host={route.host}
      guest={route.guest}
      canStart={route.canStart}
      defaultMode={route.defaultMode}
      onBack={navigator.goBack}
    />
  );
}
