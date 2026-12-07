// Asistencias y atajadas del partido: cada equipo ve las suyas y el rival las confirma o rechaza.

import { StyleSheet, Text, View } from 'react-native';

import type { StatClaimsController } from '../../controllers/useStatClaims';
import { STAT_LABEL, STAT_STATUS_LABEL } from '../../domain/statClaims';
import { colors, font, space } from '../theme';
import { Card } from './Card';
import { PrimaryButton } from './PrimaryButton';

export function StatClaimsPanel({ controller }: { controller: StatClaimsController }) {
  if (controller.state.kind !== 'success') return null; // sin estadísticas, no se muestra nada
  const claims = controller.state.data;
  const busy = controller.action.busy;
  return (
    <Card title="Asistencias y atajadas">
      <Text style={styles.meta}>
        Si la rechazas, no cuenta. Sin respuesta en 72 horas, tampoco cuenta.
      </Text>
      {claims.map((c) => (
        <View key={c.id} style={styles.item}>
          <Text style={styles.line}>
            <Text style={styles.strong}>{c.display_name}</Text> · {STAT_LABEL[c.stat]}: {c.amount}
          </Text>
          <Text style={styles.meta}>{STAT_STATUS_LABEL[c.status]}</Text>
          {c.can_decide ? (
            <View style={styles.row}>
              <View style={styles.cell}>
                <PrimaryButton
                  label="No fue así"
                  variant="secondary"
                  disabled={busy}
                  onPress={() => void controller.handleDecide(c.id, false)}
                />
              </View>
              <View style={styles.cell}>
                <PrimaryButton
                  label="Confirmar"
                  disabled={busy}
                  onPress={() => void controller.handleDecide(c.id, true)}
                />
              </View>
            </View>
          ) : null}
        </View>
      ))}
      {controller.action.message ? (
        <Text style={styles.line} accessibilityLiveRegion="polite">
          {controller.action.message}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  item: { gap: space.xs, paddingVertical: space.xs },
  row: { flexDirection: 'row', gap: space.sm },
  cell: { flex: 1 },
  line: { color: colors.text, fontSize: font.body },
  strong: { fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: font.small },
});
