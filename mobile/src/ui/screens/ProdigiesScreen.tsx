// Cartas Prodigio: el karma del jugador arriba y las 7 cartas con su avance «n de 15» y sus desafíos.
// Solo se anima una carta a la vez: la abierta, o la de la revelación mientras se ve.

import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { CardFaceData } from '../../domain/cardModels';
import type { ProdigyCode, ProdigyPage } from '../../domain/prodigyModels';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { ProdigyRevealModal } from '../prodigy/ProdigyRevealModal';
import { ProdigyRow } from '../prodigy/ProdigyRow';
import { font } from '../theme';

interface Props {
  controller: Loader<ProdigyPage>;
  face: CardFaceData;
  own?: boolean; // la ficha propia («tus») o la de otra persona («sus»)
  onBack: () => void;
}

const karmaHelp = (own: boolean): string => {
  const whose = own ? 'tus' : 'sus';
  return (
    `Sale de ${whose} últimos 30 partidos confirmados: check-in, buenas notas, ayudar como refuerzo y cumplir ` +
    'convocatorias suman Héroe (cada sanción resta 5); goleadas, remontadas, goles en el descuento, ' +
    `hat-tricks y repetir victoria ante un rival suman Villano. El lado con más puntos pinta ${whose} cartas.`
  );
};

export function ProdigiesScreen({ controller, face, own = true, onBack }: Props) {
  const [open, setOpen] = useState<ProdigyCode | null>(null);
  const [revealing, setRevealing] = useState<ProdigyCode | null>(null);
  return (
    <Screen title="Prodigios" tone="dark" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {({ karma, cards }) => (
          <ScrollView contentContainerStyle={styles.list}>
            <View style={styles.karma}>
              <Text style={styles.karmaText}>{`Héroe ${karma.hero} · Villano ${karma.villain}`}</Text>
              <Text style={styles.help}>{karmaHelp(own)}</Text>
            </View>
            {cards.map((p) => (
              <ProdigyRow
                key={p.code}
                prodigy={p}
                face={face}
                karma={karma.side}
                open={open === p.code}
                animated={open === p.code && revealing === null}
                onToggle={() => setOpen(open === p.code ? null : p.code)}
                onReveal={() => setRevealing(p.code)}
              />
            ))}
            {revealing ? (
              <ProdigyRevealModal code={revealing} face={face} karma={karma.side} onClose={() => setRevealing(null)} />
            ) : null}
          </ScrollView>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 18, paddingBottom: 24 },
  karma: { gap: 4 },
  karmaText: { color: '#EAF5EE', fontSize: font.heading, fontWeight: '700' },
  help: { color: '#9DB8A8', fontSize: font.small },
});
