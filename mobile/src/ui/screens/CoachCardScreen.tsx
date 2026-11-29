// Carta del DT (Sprint 33): lámina con media y atributos, su pizarra, los hechos y el avance de cada atributo.

import { StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { CoachCard } from '../../domain/coachModels';
import { COACH_NOTE, coachFace, coachFacts } from '../../domain/coachModels';
import { AttributeProgress } from '../components/AttributeProgress';
import { CardFront } from '../components/CardFront';
import { FormationBoard } from '../components/FormationBoard';
import { ScaledCard } from '../components/ScaledCard';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { font } from '../theme';

interface Props {
  controller: Loader<CoachCard>;
  onBack: () => void;
}

export function CoachCardScreen({ controller, onBack }: Props) {
  return (
    <Screen title="Carta de DT" tone="dark" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(card) => (
          <>
            <View style={styles.center}>
              <ScaledCard width={250}>
                <CardFront face={coachFace(card)} />
              </ScaledCard>
            </View>
            <Text style={styles.teams}>
              {card.teams.length ? `DT de ${card.teams.join(', ')}` : 'DT agente libre'}
            </Text>
            <FormationBoard formation={card.formation} style={card.style} />
            <View style={styles.facts}>
              {coachFacts(card).map((f) => (
                <View key={f.label} style={styles.fact}>
                  <Text style={styles.value}>{f.value}</Text>
                  <Text style={styles.label}>{f.label}</Text>
                </View>
              ))}
            </View>
            <AttributeProgress
              kind="COACH"
              attributes={card.attributes}
              calibrationLeft={card.calibration_left}
              note={COACH_NOTE}
            />
          </>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  teams: { color: '#9DB8A8', fontSize: font.small, textAlign: 'center' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fact: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    paddingVertical: 6,
  },
  value: { color: '#EAF5EE', fontSize: 20, fontWeight: '900' },
  label: { color: '#9DB8A8', fontSize: 10, fontWeight: '700' },
});
