// Después de crear la ficha (Sprint 32): buscar equipo, crear uno o seguir como agente libre.

import { StyleSheet, Text } from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { colors, font } from '../theme';

export type FirstPath = 'teamSearch' | 'createTeam' | 'freeAgentPanel' | 'myCard';

export function ChoosePathScreen({ onPick }: { onPick: (path: FirstPath) => void }) {
  return (
    <Screen title="¡Tu ficha está lista!">
      <Text style={styles.meta}>
        Ahora eres agente libre. Para que tu ficha progrese tienes que jugar partidos en equipos de la app:
        puedes unirte a uno, crear el tuyo o seguir libre y jugar como refuerzo de distintos equipos.
      </Text>
      <PrimaryButton label="Buscar equipo" onPress={() => onPick('teamSearch')} />
      <PrimaryButton label="Crear mi equipo" variant="secondary" onPress={() => onPick('createTeam')} />
      <PrimaryButton
        label="Seguir como agente libre"
        variant="secondary"
        onPress={() => onPick('freeAgentPanel')}
      />
      <PrimaryButton label="Ver mi ficha primero" variant="secondary" onPress={() => onPick('myCard')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { color: colors.textMuted, fontSize: font.body },
});
