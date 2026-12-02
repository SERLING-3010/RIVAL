// Carta del DT (Sprint 33): lámina con media y atributos, su pizarra, los hechos y el avance de cada atributo.

import { StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { NewExtraController } from '../../controllers/useNewExtra';
import type { CoachCard } from '../../domain/coachModels';
import { COACH_FEATS, COACH_TIER_LABEL, COACH_TIER_METAL, coachFeatName } from '../../domain/coachFeatModels';
import { COACH_NOTE, coachFace, coachFacts } from '../../domain/coachModels';
import { AttributeProgress } from '../components/AttributeProgress';
import { CoachFeatGallery } from '../components/CoachFeatGallery';
import { FeatList } from '../components/FeatList';
import { FormationBoard } from '../components/FormationBoard';
import { NewCardReveal } from '../components/NewCardReveal';
import { PizarraFace } from '../components/PizarraFace';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { font } from '../theme';

interface Props {
  controller: Loader<CoachCard>;
  onBack: () => void;
  newExtra?: NewExtraController; // Sprint 36: hazañas de DT recién ganadas
}

export function CoachCardScreen({ controller, onBack, newExtra }: Props) {
  return (
    <Screen title="Carta de DT" tone="dark" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(card) => (
          <>
            {newExtra?.reveal ? (
              <NewCardReveal tier={null} info={newExtra.reveal} owner="tuya" onDone={newExtra.handleDone}>
                <PizarraFace
                  id="reveal"
                  media={card.media}
                  formation={card.formation}
                  name={card.display_name}
                  stats={coachFace(card).stats}
                  frame={{ kind: 'wood' }}
                  accent={newExtra.reveal.color}
                  emblem={COACH_FEATS[newExtra.reveal.code]?.emblem}
                  look={newExtra.reveal.code}
                  gpu="live"
                  tab={{
                    text: newExtra.reveal.title.toUpperCase(),
                    bg: newExtra.reveal.color,
                    ink: '#1E2A25',
                  }}
                />
              </NewCardReveal>
            ) : null}
            <View style={styles.center}>
              <PizarraFace
                id="main"
                media={card.media}
                formation={card.formation}
                name={card.display_name}
                stats={coachFace(card).stats}
                frame={{
                  kind: 'metal',
                  hi: COACH_TIER_METAL[card.tier][0],
                  lo: COACH_TIER_METAL[card.tier][1],
                }}
                accent={COACH_TIER_METAL[card.tier][0]}
                look={card.tier}
                gpu={newExtra?.reveal ? 'still' : 'live'}
                tab={{
                  text: COACH_TIER_LABEL[card.tier],
                  bg: COACH_TIER_METAL[card.tier][0],
                  ink: '#1A1206',
                }}
              />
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
            <CoachFeatGallery coach={card} />
            <FeatList feats={card.feats} bonus={card.feat_bonus} nameOf={coachFeatName} />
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
