// Refuerzos de un partido (Sprint 32): el administrador invita agentes libres; cada uno decide.

import { StyleSheet, Text } from 'react-native';

import type { ContractGuestsController } from '../../controllers/useGuests';
import { GUEST_STATUS_LABEL, MAX_GUESTS, invitedIds, openGuests } from '../../domain/guestModels';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font } from '../theme';

interface Props {
  controller: ContractGuestsController;
  onBack: () => void;
}

export function ContractGuestsScreen({ controller, onBack }: Props) {
  const { guests, agents, action } = controller;
  const current = guests.state.kind === 'success' ? guests.state.data : [];
  const taken = invitedIds(current);
  const full = openGuests(current).length >= MAX_GUESTS;
  return (
    <Screen title="Refuerzos" onBack={onBack}>
      <Text style={styles.meta}>
        Invita agentes libres a este partido (hasta {MAX_GUESTS}). Juegan sin unirse al equipo y solo si
        aceptan; el partido cuenta para su ficha.
      </Text>
      <StateView state={guests.state} onRetry={guests.handleReload}>
        {(items) =>
          items.length === 0 ? (
            <Text style={styles.meta}>Todavía no invitas a nadie.</Text>
          ) : (
            items.map((g) => (
              <Card key={g.id} title={g.player_name} badge={GUEST_STATUS_LABEL[g.status]}>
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
      <Text style={styles.section}>Agentes libres de tu ciudad</Text>
      <StateView state={agents.state} onRetry={agents.handleReload}>
        {(page) =>
          page.items.map((a) => (
            <Card
              key={a.user_id}
              title={a.display_name}
              subtitle={`${a.position ?? 'Sin posición'} · ${a.neighborhood}`}
            >
              {a.note ? <Text style={styles.meta}>{a.note}</Text> : null}
              <PrimaryButton
                label={taken.has(a.user_id) ? 'Ya invitado' : 'Invitar como refuerzo'}
                disabled={action.busy || full || taken.has(a.user_id)}
                onPress={() => void controller.handleInvite(a.user_id)}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
  section: { color: colors.text, fontSize: font.body, fontWeight: '800', marginTop: 8 },
});
