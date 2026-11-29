// Calificar al DT (Sprint 33): un jugador sorteado de la planilla califica su liderazgo de 1 a 5 estrellas.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CoachRatingController } from '../../controllers/useCoach';
import { STAR_HINT } from '../../domain/attributeModels';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font, MIN_TOUCH } from '../theme';

interface Props {
  controller: CoachRatingController;
  onBack: () => void;
}

export function RateCoachScreen({ controller, onBack }: Props) {
  const [stars, setStars] = useState(3);
  return (
    <Screen title="Calificar a tu DT" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(items) =>
          items.map((c) => (
            <Card key={c.contract_id} title={`¿Cómo te dirigió ${c.coach_name}?`}>
              <Text style={styles.meta}>
                RIVAL te sorteó para calificar su liderazgo en este partido. 3 estrellas es lo normal. Nadie
                ve quién calificó a quién.
              </Text>
              <View style={styles.row}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => setStars(n)}
                    accessibilityRole="button"
                    accessibilityLabel={`${n} estrellas, ${STAR_HINT[n - 1]}`}
                    accessibilityState={{ selected: n === stars }}
                    style={styles.star}
                  >
                    <Text style={[styles.starText, n <= stars ? styles.on : styles.off]}>★</Text>
                  </Pressable>
                ))}
              </View>
              <PrimaryButton
                label="Enviar calificación"
                disabled={controller.action.busy}
                onPress={() => void controller.handleRate(stars)}
              />
            </Card>
          ))
        }
      </StateView>
      {controller.action.message ? (
        <Text style={styles.meta} accessibilityLiveRegion="polite">
          {controller.action.message}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { color: colors.textMuted, fontSize: font.small },
  row: { flexDirection: 'row', justifyContent: 'center' },
  star: { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 32 },
  on: { color: '#E0A800' },
  off: { color: '#C9D3CD' },
});
