// Marcador del partido: lo que reportó cada equipo y, si corresponde, el formulario para reportar.

import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { Contract } from '../../domain/contractModels';
import { RESULT_STATUS_LABEL } from '../../domain/contractRules';
import { colors, font } from '../theme';
import { Card } from './Card';
import { PrimaryButton } from './PrimaryButton';
import { TextField } from './TextField';

interface Props {
  contract: Contract;
  canReport: boolean;
  busy: boolean;
  onReport: (hostScore: number, guestScore: number) => void;
  /** Solo para el DT o el capitán con resultado confirmado: abre la planilla del partido. */
  onLineup?: () => void;
  /** Sprint 39: marcador del partido en vivo terminado; llena el formulario y cada equipo lo confirma. */
  suggested?: { host: number; guest: number };
}

const score = (text: string): number | null => (/^\d{1,3}$/.test(text.trim()) ? Number(text) : null);

export function ResultPanel({ contract, canReport, busy, onReport, onLineup, suggested }: Props) {
  const [host, setHost] = useState(suggested ? String(suggested.host) : '');
  const [guest, setGuest] = useState(suggested ? String(suggested.guest) : '');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!suggested) return; // el marcador en vivo puede llegar después del contrato: llena solo si está vacío
    setHost((h) => h || String(suggested.host));
    setGuest((g) => g || String(suggested.guest));
  }, [suggested?.host, suggested?.guest]); // eslint-disable-line react-hooks/exhaustive-deps
  const result = contract.result;
  if (!result && !canReport) return null;
  const name = (side: string) => (side === 'HOST' ? contract.host.name : contract.guest.name);
  const submit = () => {
    const h = score(host);
    const g = score(guest);
    if (h === null || g === null) {
      setError('Escribe el marcador de cada equipo con números de 0 a 999.');
      return;
    }
    setError(null);
    onReport(h, g);
  };
  const confirmed = result?.status === 'CONFIRMED';
  return (
    <Card
      title={confirmed ? `Resultado: ${result?.host_score} – ${result?.guest_score}` : 'Resultado'}
      badge={result ? RESULT_STATUS_LABEL[result.status] : undefined}
    >
      {(result?.reports ?? []).map((r) => (
        <Text key={r.side} style={styles.line}>
          {name(r.side)} reportó: {contract.host.name} {r.host_score} – {r.guest_score} {contract.guest.name}
        </Text>
      ))}
      {confirmed && onLineup ? (
        <PrimaryButton label="Registrar planilla" variant="secondary" onPress={onLineup} />
      ) : null}
      {canReport ? (
        <>
          <TextField
            label={`Goles de ${contract.host.name}`}
            keyboardType="number-pad"
            value={host}
            onChangeText={setHost}
          />
          <TextField
            label={`Goles de ${contract.guest.name}`}
            keyboardType="number-pad"
            value={guest}
            onChangeText={setGuest}
          />
          {suggested ? <Text style={styles.meta}>Marcador del partido en vivo: confírmalo.</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label="Reportar marcador" disabled={busy} onPress={submit} />
          <Text style={styles.meta}>
            Vale cuando el rival reporta el mismo marcador; si no coincide, queda en disputa.
          </Text>
        </>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
  error: { color: colors.danger, fontSize: font.body },
});
