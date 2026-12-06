// Cartas 99: se abren con media 90; cuatro grupos por posición, «n de 10» y los objetivos al tocar.
// Sin siluetas todavía (Parte 3).

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { Cards99Page } from '../../domain/cards99Models';
import { goalsDone, groupByPosition } from '../../domain/cards99Models';
import { formatDay } from '../../domain/dateTime';
import { Card99Goals } from '../components/Card99Goals';
import { Screen } from '../components/Screen';
import { StateView } from '../components/StateView';
import { font, MIN_TOUCH } from '../theme';

interface Props {
  controller: Loader<Cards99Page>;
  media: number | null; // la media de la ficha; null mientras carga o si falla
  own?: boolean;
  onBack: () => void;
  onPreview?: () => void; // botón temporal de prueba; solo en desarrollo
}

const intro = (page: Cards99Page, media: number | null, own: boolean): string => {
  if (page.unlocked_at) return `Abiertas desde el ${formatDay(page.unlocked_at)}. Los objetivos cuentan desde ese día.`;
  return own
    ? `Se abren cuando tu media llega a ${page.min_media}.${media === null ? '' : ` Tu media: ${media}.`}`
    : `Se abren cuando llega a media ${page.min_media}.`;
};

export function Cards99Screen({ controller, media, own = true, onBack, onPreview }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Screen title="Cartas 99" tone="dark" onBack={onBack}>
      <StateView state={controller.state} onRetry={controller.handleReload}>
        {(page) => (
          <ScrollView contentContainerStyle={styles.list}>
            <Text style={styles.help}>{intro(page, media, own)}</Text>
            {__DEV__ && onPreview ? (
              <Pressable onPress={onPreview} accessibilityRole="button" style={styles.head}>
                <Text style={styles.title}>Ver las 20 (prueba)</Text>
              </Pressable>
            ) : null}
            {groupByPosition(page.cards).map((g) => (
              <View key={g.position} style={styles.group}>
                <Text style={styles.heading}>{g.label}</Text>
                {g.cards.map((c) => (
                  <View key={c.code}>
                    <Pressable
                      onPress={() => setOpen(open === c.code ? null : c.code)}
                      accessibilityRole="button"
                      accessibilityLabel={`${c.title}, ${goalsDone(c)} de ${c.goals.length}`}
                      accessibilityState={{ expanded: open === c.code }}
                      style={styles.head}
                    >
                      <Text style={styles.title}>{c.title}</Text>
                      <Text style={styles.count}>{`${goalsDone(c)} de ${c.goals.length}`}</Text>
                      {c.earned_at ? <Text style={styles.note}>{`Ganada el ${formatDay(c.earned_at)}`}</Text> : null}
                      {!c.eligible ? <Text style={styles.note}>{own ? 'No es de tu posición' : 'No es de su posición'}</Text> : null}
                    </Pressable>
                    {open === c.code ? <Card99Goals goals={c.goals} /> : null}
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 18, paddingBottom: 24 },
  help: { color: '#9DB8A8', fontSize: font.small },
  group: { gap: 8 },
  heading: { color: '#EAF5EE', fontSize: font.heading, fontWeight: '700' },
  head: { minHeight: MIN_TOUCH, justifyContent: 'center', gap: 2 },
  title: { color: '#EAF5EE', fontSize: font.body, fontWeight: '600' },
  count: { color: '#EAF5EE', fontSize: font.small },
  note: { color: '#9DB8A8', fontSize: font.small },
});
