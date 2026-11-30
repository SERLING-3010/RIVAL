// Mis invitaciones como DT invitado (Sprint 37): dirijo un partido de un equipo sin unirme a él.

import { StyleSheet, Text } from 'react-native';

import type { MyCoachInvitesController } from '../../controllers/useCoachGuests';
import { COACH_GUEST_STATUS_LABEL } from '../../domain/coachGuestModels';
import { formatLocal } from '../../domain/dateTime';
import { colors, font } from '../theme';
import { Card } from './Card';
import { PrimaryButton } from './PrimaryButton';
import { StateView } from './StateView';

export function CoachInvitesSection({ controller }: { controller: MyCoachInvitesController }) {
  const busy = controller.action.busy;
  return (
    <StateView state={controller.state} onRetry={controller.handleReload}>
      {(items) =>
        items.length === 0 ? null : (
          <>
            <Text style={styles.section}>Como DT invitado</Text>
            {items.map((g) => (
              <Card
                key={g.id}
                title={`${g.team} te invita a dirigir`}
                subtitle={`Partido: ${formatLocal(g.kickoff_at)}`}
                badge={COACH_GUEST_STATUS_LABEL[g.status]}
              >
                {g.status === 'INVITED' ? (
                  <>
                    <PrimaryButton
                      label="Acepto dirigir ese partido"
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
            ))}
            {controller.action.message ? (
              <Text style={styles.line} accessibilityLiveRegion="polite">
                {controller.action.message}
              </Text>
            ) : null}
          </>
        )
      }
    </StateView>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  section: { color: colors.text, fontSize: font.body, fontWeight: '800', marginTop: 8 },
});
