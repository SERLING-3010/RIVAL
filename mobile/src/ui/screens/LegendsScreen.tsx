// Láminas de leyenda: las 8 con su carta (la del propio jugador), su avance «n de 10» y sus objetivos.

import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { CardFaceData } from '../../domain/cardModels';
import type { Legend, LegendCode } from '../../domain/legendModels';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { LegendRow } from '../legend/LegendRow';

interface Props {
  controller: Loader<Legend[]>;
  face: CardFaceData;
  onBack: () => void;
  onPrototype?: () => void; // prototipo de la carta Prodigio Voltaje
}

export function LegendsScreen({ controller, face, onBack, onPrototype }: Props) {
  const [open, setOpen] = useState<LegendCode | null>(null);
  return (
    <Screen title="Láminas de leyenda" tone="dark" onBack={onBack}>
      {onPrototype ? <PrimaryButton label="Probar Prodigio Voltaje" variant="secondary" onPress={onPrototype} /> : null}
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(legends) => (
          <ScrollView contentContainerStyle={styles.list}>
            {legends.map((l) => (
              <LegendRow
                key={l.code}
                legend={l}
                face={face}
                open={open === l.code}
                onToggle={() => setOpen(open === l.code ? null : l.code)}
              />
            ))}
          </ScrollView>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: 18, paddingBottom: 24 } });
