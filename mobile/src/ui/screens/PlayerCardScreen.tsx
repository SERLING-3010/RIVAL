// Ficha del jugador como carta (Sprints 20 y 23): lámina metálica que se voltea para ver la ficha completa.
// Todo sale de partidos con resultado confirmado y planilla; la carta no se compra.

import { Pressable, StyleSheet, Text } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { NewCardController } from '../../controllers/useNewCard';
import type { NewExtraController } from '../../controllers/useNewExtra';
import { faceFromPlayer } from '../../domain/cardModels';
import type { PlayerCard } from '../../domain/managerModels';
import { revealShowcase } from '../../domain/newExtras';
import { AttributeProgress } from '../components/AttributeProgress';
import { CardFront } from '../components/CardFront';
import { ShowcaseFront } from '../components/ShowcaseFront';
import { CardProgress } from '../components/CardProgress';
import { EventGallery } from '../components/EventGallery';
import { FeatGallery } from '../components/FeatGallery';
import { FeatList } from '../components/FeatList';
import { NewCardReveal } from '../components/NewCardReveal';
import { PlayerCardFoil } from '../components/PlayerCardFoil';
import { PrimaryButton } from '../components/PrimaryButton';
import { NewProdigyCard } from '../prodigy/NewProdigyCard';
import { ScaledCard } from '../components/ScaledCard';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { font, MIN_TOUCH } from '../theme';

interface Props {
  controller: Loader<PlayerCard>;
  onReport: (userId: number, name: string) => void;
  onBadges: (userId: number, name: string) => void;
  onBack: () => void;
  newCard: NewCardController; // Sprint 23: «¡Nueva carta!» solo en la ficha propia
  onEditProfile?: () => void; // Sprint 35: solo en la ficha propia
  onChooseCard?: () => void; // Sprint 36: mantener presionada la carta propia
  newExtra?: NewExtraController; // Sprint 36: hazañas y eventos recién ganados
  onLegends?: () => void; // láminas de leyenda del jugador
  onProdigies?: () => void; // cartas Prodigio del jugador
  onCards99?: () => void; // Cartas 99 del jugador
}

export function PlayerCardScreen({
  controller,
  onReport,
  onBadges,
  onBack,
  newCard,
  onEditProfile,
  onChooseCard,
  newExtra,
  onLegends,
  onProdigies,
  onCards99,
}: Props) {
  return (
    <Screen title="Ficha del jugador" tone="dark" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(card) => (
          <>
            {newCard.reveal ? (
              <NewCardReveal tier={newCard.reveal} owner="tuya" onDone={newCard.handleDone}>
                <ScaledCard width={210}>
                  <CardFront face={{ ...faceFromPlayer(card), tier: newCard.reveal }} gpu="live" />
                </ScaledCard>
              </NewCardReveal>
            ) : null}
            {!newCard.reveal && newExtra?.reveal ? (
              <NewCardReveal tier={null} info={newExtra.reveal} owner="tuya" onDone={newExtra.handleDone}>
                {newExtra.reveal.kind === 'PRODIGY' ? (
                  <NewProdigyCard
                    code={newExtra.reveal.code}
                    karma={newExtra.reveal.karma ?? 'HEROE'}
                    face={faceFromPlayer(card)}
                  />
                ) : (
                  <ScaledCard width={210}>
                    <ShowcaseFront face={faceFromPlayer(card)} showcase={revealShowcase(newExtra.reveal)} />
                  </ScaledCard>
                )}
              </NewCardReveal>
            ) : null}
            {/* Con un Prodigio revelándose, el frente queda quieto: una sola carta animada a la vez. */}
            <PlayerCardFoil
              player={card}
              onLongPress={onChooseCard}
              still={!newCard.reveal && newExtra?.reveal?.kind === 'PRODIGY'}
            />
            <Text style={styles.hint}>
              Toca la carta para ver la ficha completa
              {onChooseCard ? '; mantenla presionada para elegir cuál mostrar' : ''}.
            </Text>
            {onEditProfile ? (
              <PrimaryButton label="Editar mi ficha" variant="secondary" onPress={onEditProfile} />
            ) : null}
            <AttributeProgress
              kind={card.card.attribute_kind}
              attributes={card.card.attributes}
              calibrationLeft={card.card.calibration_left}
            />
            <EventGallery player={card} />
            <FeatGallery player={card} />
            <FeatList feats={card.card.feats} bonus={card.card.feat_bonus} />
            <CardProgress card={card.card} />
            {onLegends ? <PrimaryButton label="Láminas de leyenda" onPress={onLegends} /> : null}
            {onProdigies ? <PrimaryButton label="Prodigios" onPress={onProdigies} /> : null}
            {onCards99 ? <PrimaryButton label="Cartas 99" onPress={onCards99} /> : null}
            <PrimaryButton label="Insignias" onPress={() => onBadges(card.user_id, card.display_name)} />
            <Pressable
              onPress={() => onReport(card.user_id, card.display_name)}
              accessibilityRole="button"
              style={styles.report}
            >
              <Text style={styles.reportText}>Reportar jugador</Text>
            </Pressable>
          </>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { color: '#EAF5EE', fontSize: font.small, textAlign: 'center' },
  report: { minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  reportText: { color: '#FFB48A', fontSize: font.body, fontWeight: '600' },
});
