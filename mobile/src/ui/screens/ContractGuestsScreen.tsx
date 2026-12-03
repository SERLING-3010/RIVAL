// Refuerzos de un partido (Sprint 32): el administrador invita agentes libres; cada uno decide.
// Sprint 37: también un DT invitado, con el selector Jugador / DT.

import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { ContractCoachGuestsController } from '../../controllers/useCoachGuests';
import type { ContractGuestsController } from '../../controllers/useGuests';
import { GUEST_STATUS_LABEL, MAX_GUESTS, invitedIds, openGuests } from '../../domain/guestModels';
import { Card } from '../components/Card';
import { ChoiceChips } from '../components/ChoiceChips';
import { CoachGuestSection } from '../components/CoachGuestSection';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font } from '../theme';

interface Props {
  controller: ContractGuestsController;
  coach: ContractCoachGuestsController;
  onCoachCard: (userId: number) => void;
  onBack: () => void;
}

const KINDS = [
  { value: 'PLAYER', label: 'Jugador' },
  { value: 'COACH', label: 'DT' },
];

export function ContractGuestsScreen({ controller, coach, onCoachCard, onBack }: Props) {
  const [kind, setKind] = useState('PLAYER');
  return (
    <Screen title="Refuerzos" onBack={onBack}>
      <ChoiceChips label="Invitar" choices={KINDS} selected={[kind]} onToggle={setKind} />
      {kind === 'COACH' ? (
        <CoachGuestSection controller={coach} onCoachCard={onCoachCard} />
      ) : (
        <PlayerGuests controller={controller} />
      )}
    </Screen>
  );
}

function PlayerGuests({ controller }: { controller: ContractGuestsController }) {
  const { guests, agents, action } = controller;
  const current = guests.state.kind === 'success' ? guests.state.data : [];
  const taken = invitedIds(current);
  const full = openGuests(current).length >= MAX_GUESTS;
  return (
    <>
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
    </>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
  section: { color: colors.text, fontSize: font.body, fontWeight: '800', marginTop: 8 },
});
