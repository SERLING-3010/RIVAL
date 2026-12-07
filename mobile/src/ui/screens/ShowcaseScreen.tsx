// Elegir la carta que se muestra (Sprint 36): en la ficha y en la plantilla. Se abre manteniendo presionada
// la carta propia. Solo aparecen las cartas que el jugador ya ganó.

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import { toAppError } from '../../domain/appError';
import { faceFromPlayer } from '../../domain/cardModels';
import type { Card99 } from '../../domain/cards99Models';
import type { Legend } from '../../domain/legendModels';
import type { PlayerCard } from '../../domain/managerModels';
import type { KarmaSide, Prodigy } from '../../domain/prodigyModels';
import type { ShowcaseOption } from '../../domain/showcaseModels';
import { isShown, showcaseOptions } from '../../domain/showcaseModels';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScaledCard } from '../components/ScaledCard';
import { Screen } from '../components/Screen';
import { ShowcaseFront } from '../components/ShowcaseFront';
import { StateView } from '../components/StateView';
import { colors, font } from '../theme';

interface Props {
  controller: Loader<PlayerCard>;
  legends?: Legend[]; // láminas de leyenda ganadas, para poder mostrarlas
  prodigies?: Prodigy[]; // cartas Prodigio ganadas
  karma?: KarmaSide; // color de los prodigios
  cards99?: Card99[]; // Cartas 99 ganadas
  onChoose: (option: ShowcaseOption | null) => Promise<void>;
  onBack: () => void;
}

export function ShowcaseScreen({ controller, legends, prodigies, karma, cards99, onChoose, onBack }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const choose = async (option: ShowcaseOption | null) => {
    try {
      await onChoose(option);
    } catch (e) {
      setMessage(toAppError(e).message);
    }
  };
  return (
    <Screen title="Elegir mi carta" tone="dark" onBack={onBack}>
      <Text style={styles.meta}>
        Toca la carta que quieres mostrar en tu ficha y en la plantilla de tu equipo.
      </Text>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(player) => (
          <>
            <ScrollView contentContainerStyle={styles.grid}>
              {showcaseOptions(player, legends, prodigies, karma, cards99).map((o) => (
                <Pressable
                  key={`${o.kind}-${o.ref}`}
                  onPress={() => void choose(o)}
                  accessibilityRole="button"
                  accessibilityLabel={`Mostrar ${o.title}`}
                  accessibilityState={{ selected: isShown(o, player.showcase) }}
                  style={[styles.option, isShown(o, player.showcase) ? styles.chosen : null]}
                >
                  <ScaledCard width={96}>
                    <ShowcaseFront face={faceFromPlayer(player)} showcase={o.showcase} still />
                  </ScaledCard>
                  <Text style={styles.title} numberOfLines={2}>
                    {o.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View>
              <PrimaryButton
                label="Mostrar mi mejor carta"
                variant="secondary"
                onPress={() => void choose(null)}
              />
            </View>
          </>
        )}
      </StateView>
      {message ? <Text style={styles.error}>{message}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { color: '#9DB8A8', fontSize: font.small },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: {
    width: 104,
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chosen: { borderColor: '#2BD46B' },
  title: { color: '#EAF5EE', fontSize: 11, textAlign: 'center' },
  error: { color: colors.danger, fontSize: font.body },
});
