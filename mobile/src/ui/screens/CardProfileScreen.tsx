// Crea tu ficha (Sprint 32): al empezar, el jugador elige posición, pie y apodo; el DT, formación y estilo.
// Con esto nace su lámina; después elige si busca equipo, crea uno o sigue como agente libre.

import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { toAppError } from '../../domain/appError';
import type { CardProfilePayload } from '../../domain/cardProfileModels';
import {
  buildCardProfile,
  FOOT_CHOICES,
  FORMATION_CHOICES,
  NAME_CHOICES,
  POSITION_CHOICES,
  STYLE_CHOICES,
} from '../../domain/cardProfileModels';
import type { UserRole } from '../../domain/models';
import { ChoiceChips } from '../components/ChoiceChips';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors, font } from '../theme';

interface Props {
  roles: UserRole[];
  onSave: (payload: CardProfilePayload) => Promise<void>;
  onLogout?: () => void; // al empezar
  onBack?: () => void; // Sprint 35: al editar la ficha desde la carta
  initial?: CardProfilePayload;
}

export function CardProfileScreen({ roles, onSave, onLogout, onBack, initial }: Props) {
  const [form, setForm] = useState<CardProfilePayload>(initial ?? {});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pick = (key: keyof CardProfilePayload) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const one = (value: string | undefined) => (value ? [value] : []);
  const save = async () => {
    const built = buildCardProfile(roles, form);
    if ('error' in built) return setError(built.error);
    setError(null);
    setBusy(true);
    try {
      await onSave(built.payload);
    } catch (e) {
      setError(toAppError(e).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen title={initial ? 'Editar mi ficha' : 'Crea tu ficha'} onBack={onBack}>
      <Text style={styles.meta}>
        Tu ficha es lo principal en RIVAL: sube jugando partidos confirmados, con tu equipo, a préstamo o como
        refuerzo de otros equipos.
      </Text>
      {roles.includes('PLAYER') ? (
        <>
          <ChoiceChips
            label="Posición"
            choices={POSITION_CHOICES}
            selected={one(form.position)}
            onToggle={pick('position')}
          />
          <ChoiceChips
            label="Pie hábil"
            choices={FOOT_CHOICES}
            selected={one(form.foot)}
            onToggle={pick('foot')}
          />
          <TextField
            label="Apodo para tu carta (opcional)"
            value={form.nickname ?? ''}
            onChangeText={pick('nickname')}
          />
          <ChoiceChips
            label="En tu carta va"
            choices={NAME_CHOICES}
            selected={[form.name_choice ?? 'FULL']}
            onToggle={pick('name_choice')}
          />
        </>
      ) : null}
      {roles.includes('COACH') ? (
        <>
          <ChoiceChips
            label="Formación preferida (se dibuja en tu carta de DT)"
            choices={FORMATION_CHOICES}
            selected={one(form.formation)}
            onToggle={pick('formation')}
          />
          <ChoiceChips
            label="Estilo de juego"
            choices={STYLE_CHOICES}
            selected={one(form.style)}
            onToggle={pick('style')}
          />
        </>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton
        label={initial ? 'Guardar cambios' : 'Crear mi ficha'}
        disabled={busy}
        onPress={() => void save()}
      />
      {onLogout ? <PrimaryButton label="Cerrar sesión" variant="secondary" onPress={onLogout} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { color: colors.textMuted, fontSize: font.small },
  error: { color: colors.danger, fontSize: font.body },
});
