// DT invitado de un partido (Sprint 37): la invitación del equipo y los DT libres de la ciudad.
// Si el equipo tiene DT, solo él puede invitar (cede ese partido); el backend lo comprueba.

import { StyleSheet, Text } from 'react-native';

import type { ContractCoachGuestsController } from '../../controllers/useCoachGuests';
import { COACH_GUEST_STATUS_LABEL, freeCoachLine, openCoachGuest } from '../../domain/coachGuestModels';
import { STYLE_LABEL } from '../../domain/coachModels';
import { colors, font } from '../theme';
import { Card } from './Card';
import { PrimaryButton } from './PrimaryButton';
import { StateView } from './StateView';

interface Props {
  controller: ContractCoachGuestsController;
  onCoachCard: (userId: number) => void;
}

export function CoachGuestSection({ controller, onCoachCard }: Props) {
  const { invites, coaches, action } = controller;
  const current = invites.state.kind === 'success' ? invites.state.data : [];
  const open = openCoachGuest(current);
  return (
    <>
      <Text style={styles.meta}>
        Trae a un DT libre para dirigir este partido. Si tu equipo tiene DT, solo él lo invita y le cede ese
        partido. Dirige solo si acepta, y el partido cuenta para su carta de DT.
      </Text>
      <StateView state={invites.state} onRetry={invites.handleReload}>
        {(items) =>
          items.length === 0 ? (
            <Text style={styles.meta}>Todavía no invitas a ningún DT.</Text>
          ) : (
            items.map((g) => (
              <Card key={g.id} title={g.coach_name} badge={COACH_GUEST_STATUS_LABEL[g.status]}>
                {g.status === 'INVITED' || g.status === 'ACTIVE' ? (
                  <PrimaryButton
                    label="Cancelar invitación"
                    variant="secondary"
                    disabled={action.busy}
                    onPress={() => void controller.handleCancel(g.id)}
                  />
                ) : null}
              </Card>
            ))
          )
        }
      </StateView>
      <Text style={styles.section}>DT libres de tu ciudad</Text>
      <StateView state={coaches.state} onRetry={coaches.handleReload}>
        {(items) =>
          items.map((c) => (
            <Card
              key={c.user_id}
              title={c.display_name}
              subtitle={freeCoachLine(c, (s) => STYLE_LABEL[s] ?? s)}
            >
              <PrimaryButton
                label="Ver su carta de DT"
                variant="secondary"
                onPress={() => onCoachCard(c.user_id)}
              />
              <PrimaryButton
                label={open?.coach_id === c.user_id ? 'Ya invitado' : 'Invitar como DT'}
                disabled={action.busy || open !== null}
                onPress={() => void controller.handleInvite(c.user_id)}
              />
            </Card>
          ))
        }
      </StateView>
      {action.message ? (
        <Text style={styles.line} accessibilityLiveRegion="polite">
          {action.message}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
  section: { color: colors.text, fontSize: font.body, fontWeight: '800', marginTop: 8 },
});
