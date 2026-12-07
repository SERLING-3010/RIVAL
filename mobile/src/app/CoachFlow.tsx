// Composición de los Sprints 33 a 36: carta del DT, calificar al DT, editar la ficha y elegir la carta.

import { useCoachCard, useCoachRating } from '../controllers/useCoach';
import { useNewExtra } from '../controllers/useNewExtra';
import { coachItems, extraKey } from '../domain/newExtras';
import { profileFromUser } from '../domain/cardProfileModels';
import { accountApi } from '../services/accountApi';
import { CardProfileScreen } from '../ui/screens/CardProfileScreen';
import { ShowcaseScreen } from '../ui/screens/ShowcaseScreen';
import { usePlayerCard } from '../controllers/useManager';
import { showcaseApi } from '../services/showcaseApi';
import { CoachCardScreen } from '../ui/screens/CoachCardScreen';
import { RateCoachScreen } from '../ui/screens/RateCoachScreen';
import { useLegends } from '../controllers/useLegends';
import { LegendsRoute } from './LegendsRoute';
import { Cards99PreviewScreen } from '../ui/screens/Cards99PreviewScreen';
import { Cards99Route } from './Cards99Route';
import { useCards99 } from '../controllers/useCards99';
import { ProdigiesRoute } from './ProdigiesRoute';
import { useProdigies } from '../controllers/useProdigies';
import type { Route } from '../controllers/useNavigator';
import type { MatchCtx } from './MatchFlow';

export function CoachCardRoute({ token, navigator, userId, user }: MatchCtx & { userId: number }) {
  const controller = useCoachCard(token, userId);
  const card = controller.state.kind === 'success' ? controller.state.data : null;
  const own = userId === user.id; // Sprint 36: la celebración es solo para la carta propia
  const newExtra = useNewExtra(
    own ? extraKey('coach', userId, user.id) : null,
    card ? coachItems(card.feats) : null,
  );
  return <CoachCardScreen controller={controller} onBack={navigator.goBack} newExtra={newExtra} />;
}

export function RateCoachRoute({ token, navigator, contractId }: MatchCtx & { contractId: number }) {
  return <RateCoachScreen controller={useCoachRating(token, contractId)} onBack={navigator.goBack} />;
}

export function EditCardProfileRoute({ token, navigator, user }: MatchCtx) {
  return (
    <CardProfileScreen
      roles={user.roles}
      initial={profileFromUser(user)}
      onSave={async (payload) => {
        await accountApi.saveCardProfile(token, payload);
        navigator.goBack(); // la carta se vuelve a cargar con los datos nuevos
      }}
      onBack={navigator.goBack}
    />
  );
}

/** Las rutas de la carta del DT y de editar la ficha; null si la ruta es de otra pantalla. */
export function coachRoute(route: Route, ctx: MatchCtx) {
  if (route.name === 'coachCard') return <CoachCardRoute {...ctx} userId={route.userId} />;
  if (route.name === 'rateCoach') return <RateCoachRoute {...ctx} contractId={route.contractId} />;
  if (route.name === 'editCardProfile') return <EditCardProfileRoute {...ctx} />;
  if (route.name === 'showcase') return <ShowcaseRoute {...ctx} />;
  if (route.name === 'legends') return <LegendsRoute {...ctx} userId={route.userId} />;
  if (route.name === 'prodigies') return <ProdigiesRoute {...ctx} userId={route.userId} />;
  if (route.name === 'cards99') return <Cards99Route {...ctx} userId={route.userId} />;
  if (route.name === 'cards99Preview') return <Cards99PreviewScreen onBack={ctx.navigator.goBack} />;
  return null;
}

function ShowcaseRoute({ token, navigator, user }: MatchCtx) {
  const legends = useLegends(token, user.id);
  const prodigies = useProdigies(token, user.id);
  const cards99 = useCards99(token, user.id);
  const page = prodigies.state.kind === 'success' ? prodigies.state.data : null;
  return (
    <ShowcaseScreen
      controller={usePlayerCard(token, user.id)}
      legends={legends.state.kind === 'success' ? legends.state.data : []}
      prodigies={page?.cards ?? []}
      karma={page?.karma.side}
      cards99={cards99.state.kind === 'success' ? cards99.state.data.cards : []}
      onChoose={async (option) => {
        await showcaseApi.choose(token, option?.kind ?? null, option?.ref ?? null);
        navigator.goBack(); // la ficha se vuelve a cargar con la carta elegida
      }}
      onBack={navigator.goBack}
    />
  );
}
