import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoadingScreen, SignedInFlow } from './src/app/SignedInFlow';
import { SignedOutFlow } from './src/app/SignedOutFlow';
import { FeaturesContext } from './src/ui/FeaturesContext';
import { LegalContactContext } from './src/ui/LegalContactContext';
import { CardProfileScreen } from './src/ui/screens/CardProfileScreen';
import type { FirstPath } from './src/ui/screens/ChoosePathScreen';
import { ChoosePathScreen } from './src/ui/screens/ChoosePathScreen';
import { TermsGateScreen } from './src/ui/screens/TermsGateScreen';
import { useLaunchFeatures } from './src/controllers/useLaunchFeatures';
import { useLegalContact } from './src/controllers/useLegalContact';
import { useNavigator } from './src/controllers/useNavigator';
import { usePushRegistration } from './src/controllers/usePushRegistration';
import { useSession } from './src/controllers/useSession';

function Root() {
  const session = useSession();
  const navigator = useNavigator({ name: 'rolePicker' });
  const { reset, push } = navigator;
  const [choosePath, setChoosePath] = useState(false); // Sprint 32: justo después de crear la ficha
  // Sprints 24 y 26: registra el teléfono; tocar un aviso abre su pantalla (tu ficha, el inicio o Pendientes).
  const me = session.user?.id ?? null;
  usePushRegistration(session.status === 'signedIn' ? session.token : null, (screen) => {
    if (screen === 'myCard' && me !== null) push({ name: 'playerCard', userId: me });
    else if (screen === 'coachCard' && me !== null) push({ name: 'coachCard', userId: me }); // Sprint 36
    else if (screen === 'home') reset({ name: 'home' });
    else push({ name: 'pending' });
  });

  // Al entrar o salir de sesión, la pila de navegación vuelve a empezar.
  useEffect(() => {
    if (session.status === 'signedIn') reset({ name: 'home' });
    if (session.status === 'signedOut') reset({ name: 'rolePicker' });
  }, [session.status, reset]);

  if (session.status === 'restoring') {
    return <LoadingScreen />;
  }
  if (session.status === 'signedIn' && session.user?.needs_terms) {
    // Sprint 27: cuentas anteriores o versión nueva de los textos: aceptar antes de seguir.
    return (
      <TermsGateScreen onAccept={session.handleAcceptTerms} onLogout={() => void session.handleLogout()} />
    );
  }
  if (session.status === 'signedIn' && session.user?.needs_card_profile) {
    // Sprint 32: la ficha es lo primero; sin posición (o formación, si es DT) no se sigue.
    const save = async (payload: Parameters<typeof session.handleSaveCardProfile>[0]) => {
      await session.handleSaveCardProfile(payload);
      setChoosePath(true);
    };
    return (
      <CardProfileScreen
        roles={session.user.roles}
        onSave={save}
        onLogout={() => void session.handleLogout()}
      />
    );
  }
  if (session.status === 'signedIn' && session.user && choosePath) {
    const userId = session.user.id;
    const go = (path: FirstPath) => {
      setChoosePath(false);
      reset({ name: 'home' });
      if (path === 'myCard') push({ name: 'playerCard', userId });
      else push({ name: path });
    };
    return <ChoosePathScreen onPick={go} />;
  }
  if (session.status === 'signedIn' && session.user && session.token) {
    return <SignedInFlow session={session} user={session.user} token={session.token} navigator={navigator} />;
  }
  return <SignedOutFlow session={session} navigator={navigator} />;
}

/** Sprint 29: lo que está prendido en este lanzamiento (solo fútbol, sin árbitros ni canchas). */
function LaunchFeatures({ children }: { children: ReactNode }) {
  return (
    <FeaturesContext.Provider value={useLaunchFeatures()}>
      <LegalContactContext.Provider value={useLegalContact()}>{children}</LegalContactContext.Provider>
    </FeaturesContext.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <LaunchFeatures>
        <Root />
      </LaunchFeatures>
    </SafeAreaProvider>
  );
}
