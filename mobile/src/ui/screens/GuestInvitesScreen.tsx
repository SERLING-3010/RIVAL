// Mis invitaciones como refuerzo (Sprint 32): juego un partido con un equipo sin unirme a él.
// Sprint 37: también las de DT invitado, debajo.

import { StyleSheet, Text } from 'react-native';

import type { MyCoachInvitesController } from '../../controllers/useCoachGuests';
import type { MyGuestInvitesController } from '../../controllers/useGuests';
import { formatLocal } from '../../domain/dateTime';
import { GUEST_STATUS_LABEL } from '../../domain/guestModels';
import { Card } from '../components/Card';
import { CoachInvitesSection } from '../components/CoachInvitesSection';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font } from '../theme';

interface Props {
  controller: MyGuestInvitesController;
  coach: MyCoachInvitesController;
  onBack: () => void;
}

export function GuestInvitesScreen({ controller, coach, onBack }: Props) {
  const busy = controller.action.busy;
  return (
    <Screen title="Mis invitaciones" onBack={onBack}>
      <Text style={styles.meta}>
        Como agente libre puedes jugar con distintos equipos de la app. Cada partido confirmado hace progresar
        tu ficha, y no te unes al equipo.
      </Text>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(items) =>
          items.map((g) => (
            <Card
              key={g.id}
              title={`${g.team} te invita`}
              subtitle={`Partido: ${formatLocal(g.kickoff_at)}`}
              badge={GUEST_STATUS_LABEL[g.status]}
            >
              {g.status === 'INVITED' ? (
                <>
                  <PrimaryButton
                    label="Acepto jugar ese partido"
                    disabled={busy}
                    onPress={() => void controller.handleDecide(g.id, true)}
                  />
                  <PrimaryButton
                    label="Rechazar"
                    variant="secondary"
                    disabled={busy}
                    onPress={() => void controller.handleDecide(g.id, false)}
                  />
                </>
              ) : null}
            </Card>
          ))
        }
      </StateView>
      {controller.action.message ? (
        <Text style={styles.line} accessibilityLiveRegion="polite">
          {controller.action.message}
        </Text>
      ) : null}
      <CoachInvitesSection controller={coach} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
});
