// Partido en vivo (Sprint 39): un solo planillero por partido maneja el reloj y anota y anula los goles de los
// dos equipos. Los demás miran. Al terminar, cada equipo confirma el marcador en la pantalla del partido.

import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import type { LiveMatchController } from '../../controllers/useLiveMatch';
import type { LiveMatch, LiveMode } from '../../domain/liveModels';
import { goalLabel, LIVE_MODE_LABEL } from '../../domain/liveModels';
import { ChoiceChips } from '../components/ChoiceChips';
import { LiveGoalSheet } from '../components/LiveGoalSheet';
import { LiveScoreboard } from '../components/LiveScoreboard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font, radius, space } from '../theme';

interface Team {
  id: number;
  name: string;
}

interface Props {
  controller: LiveMatchController;
  host: Team;
  guest: Team;
  canStart: boolean;
  defaultMode: LiveMode;
  onBack: () => void;
}

const MODES: LiveMode[] = ['HALVES_25', 'HALVES_45', 'FREE'];

export function LiveMatchScreen({ controller, host, guest, canStart, defaultMode, onBack }: Props) {
  const [mode, setMode] = useState<LiveMode>(defaultMode);
  const [sheet, setSheet] = useState<number | null>(null);
  const busy = controller.action.busy;
  const nameOf = (teamId: number) => (teamId === host.id ? host.name : guest.name);
  const confirmEnd = () =>
    Alert.alert('¿Terminar el partido?', 'Después cada equipo confirma el marcador.', [
      { text: 'Seguir', style: 'cancel' },
      { text: 'Terminar', onPress: () => void controller.handleEnd() },
    ]);
  const notStarted = (
    <>
      {canStart ? (
        <>
          <ChoiceChips
            label="Tiempos"
            choices={MODES.map((m) => ({ value: m, label: LIVE_MODE_LABEL[m] }))}
            selected={[mode]}
            onToggle={(v) => setMode(v as LiveMode)}
          />
          <PrimaryButton label="Iniciar partido" disabled={busy} onPress={() => void controller.handleStart(mode)} />
          <Text style={styles.meta}>Quien lo inicia queda como planillero: anota y anula los goles de los dos equipos.</Text>
        </>
      ) : (
        <Text style={styles.meta}>Aún no empieza. Lo inicia el DT o el capitán de uno de los dos equipos.</Text>
      )}
    </>
  );
  const running = (live: LiveMatch) => (
    <>
      <LiveScoreboard live={live} receivedAt={controller.receivedAt} hostName={host.name} guestName={guest.name} />
      <View style={styles.row}>
        {live.can_score_for.map((teamId) => (
          <View key={teamId} style={styles.cell}>
            <PrimaryButton label={`+ Gol ${nameOf(teamId)}`} disabled={busy} onPress={() => setSheet(teamId)} />
          </View>
        ))}
      </View>
      {sheet !== null && !busy ? (
        <LiveGoalSheet
          teamName={nameOf(sheet)}
          players={live.eligible[String(sheet)] ?? []}
          busy={busy}
          onConfirm={(scorer, kind) => {
            setSheet(null);
            void controller.handleAddGoal(sheet, scorer, kind);
          }}
          onCancel={() => setSheet(null)}
        />
      ) : null}
      {[...live.goals].reverse().map((g) => (
        <View key={g.id} style={styles.goal}>
          <Text style={styles.minute}>{goalLabel(g)}</Text>
          <Text style={styles.who}>
            {g.scorer_name ?? 'Sin asignar'} · {nameOf(g.team_id)}
          </Text>
          {g.can_remove ? (
            <PrimaryButton label="Anular" variant="secondary" disabled={busy}
              onPress={() => void controller.handleRemoveGoal(g.id)} />
          ) : null}
        </View>
      ))}
      <Text style={styles.meta}>Planillero: {live.started_by_name}</Text>
      {live.can_control && live.phase === 'FIRST_HALF' ? (
        <PrimaryButton label={live.mode === 'FREE' ? 'Entretiempo' : 'Fin 1.er tiempo'} variant="secondary"
          disabled={busy} onPress={() => void controller.handleHalfTime()} />
      ) : null}
      {live.can_control && live.phase === 'HALF_TIME' ? (
        <PrimaryButton label="Iniciar 2.º tiempo" disabled={busy} onPress={() => void controller.handleSecondHalf()} />
      ) : null}
      {live.can_control ? (
        <PrimaryButton label="Terminar partido" variant="secondary" disabled={busy} onPress={confirmEnd} />
      ) : null}
      {live.phase === 'ENDED' ? (
        <Text style={styles.meta}>Terminado: cada equipo confirma el marcador en la pantalla del partido.</Text>
      ) : null}
    </>
  );
  return (
    <Screen title="Partido en vivo" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(live) => (live === null ? notStarted : running(live))}
      </StateView>
      {controller.action.message ? (
        <Text style={styles.meta} accessibilityLiveRegion="polite">{controller.action.message}</Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  cell: { flex: 1 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  minute: { color: colors.link, fontSize: font.heading, fontWeight: '800', minWidth: 52 },
  who: { flex: 1, color: colors.text, fontSize: font.small, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: font.small },
});
