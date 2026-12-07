// Asistencias de cada jugador; atajadas y penales atajados solo en la fila del arquero.

import type { StatsForm } from '../../domain/matchStats';
import { TextField } from './TextField';

interface Props {
  name: string;
  form: StatsForm | undefined;
  isGoalkeeper: boolean;
  onChange: (field: keyof StatsForm, text: string) => void;
}

export function LineupStatsFields({ name, form, isGoalkeeper, onChange }: Props) {
  return (
    <>
      <TextField
        label={`Asistencias de ${name}`}
        keyboardType="number-pad"
        value={form?.assists ?? ''}
        placeholder="0"
        onChangeText={(v) => onChange('assists', v)}
      />
      {isGoalkeeper ? (
        <>
          <TextField
            label={`Atajadas de ${name}`}
            keyboardType="number-pad"
            value={form?.saves ?? ''}
            placeholder="0"
            onChangeText={(v) => onChange('saves', v)}
          />
          <TextField
            label={`Penales atajados de ${name}`}
            keyboardType="number-pad"
            value={form?.penaltiesSaved ?? ''}
            placeholder="0"
            onChangeText={(v) => onChange('penaltiesSaved', v)}
          />
        </>
      ) : null}
    </>
  );
}
