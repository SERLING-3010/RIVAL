// Calificar al compañero sorteado (Sprint 30): seis atributos de 1 a 5 estrellas. La nota es privada.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { RatingsController } from '../../controllers/useMatchday';
import { ATTRIBUTE_NAME, STAR_HINT, validStars } from '../../domain/attributeModels';
import type { Rateable } from '../../domain/matchdayModels';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { colors, font, MIN_TOUCH } from '../theme';

interface Props {
  controller: RatingsController;
  onBack: () => void;
}

const NORMAL = 3;

function StarRow({ code, value, onPick }: { code: string; value: number; onPick: (n: number) => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <Text style={styles.code}>{code}</Text>
        <Text style={styles.meta}>{ATTRIBUTE_NAME[code] ?? ''}</Text>
      </View>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => onPick(n)}
          accessibilityRole="button"
          accessibilityLabel={`${code}: ${n} estrellas, ${STAR_HINT[n - 1]}`}
          accessibilityState={{ selected: n === value }}
          style={styles.star}
        >
          <Text style={[styles.starText, n <= value ? styles.on : styles.off]}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

function RateOne({ person, controller }: { person: Rateable; controller: RatingsController }) {
  const [stars, setStars] = useState<number[]>(person.codes.map(() => NORMAL));
  const pick = (i: number, n: number) => setStars((s) => s.map((v, k) => (k === i ? n : v)));
  return (
    <Card title={`Califica a ${person.display_name}`}>
      <Text style={styles.meta}>
        RIVAL te asignó a esta persona al azar. 3 estrellas es un partido normal para su nivel; más o menos si
        jugó mejor o peor. Nadie ve quién calificó a quién.
      </Text>
      {person.codes.map((code, i) => (
        <StarRow key={code} code={code} value={stars[i] ?? NORMAL} onPick={(n) => pick(i, n)} />
      ))}
      <PrimaryButton
        label="Enviar calificación"
        disabled={controller.action.busy || !validStars(stars)}
        onPress={() => void controller.handleRate(person.user_id, stars)}
      />
    </Card>
  );
}

export function RateTeammatesScreen({ controller, onBack }: Props) {
  return (
    <Screen title="Calificar compañero" onBack={onBack}>
      <Text style={styles.meta}>Tienes 48 horas después del partido.</Text>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(people) => people.map((p) => <RateOne key={p.user_id} person={p} controller={controller} />)}
      </StateView>
      {controller.action.message ? (
        <Text style={styles.line} accessibilityLiveRegion="polite">
          {controller.action.message}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
  meta: { color: colors.textMuted, fontSize: font.small },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { width: 96 },
  code: { color: colors.text, fontSize: font.body, fontWeight: '800' },
  star: { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 26 },
  on: { color: '#E0A800' },
  off: { color: '#C9D3CD' },
});
