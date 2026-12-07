// Cartas 99: se abren con media 90; cuatro grupos por posición, «n de 10» y los objetivos al tocar.
// Todas las cartas son láminas quietas; la abierta se ve grande sobre su grupo.

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Loader } from '../../controllers/useLoader';
import type { Cards99Page } from '../../domain/cards99Models';
import { groupByPosition } from '../../domain/cards99Models';
import { formatDay } from '../../domain/dateTime';
import { Card99Card } from '../cards99/Card99Card';
import { Card99Tile } from '../cards99/Card99Tile';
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
            {groupByPosition(page.cards).map((g) => {
              const opened = g.cards.find((c) => c.code === open);
              return (
                <View key={g.position} style={styles.group}>
                  <Text style={styles.heading}>{g.label}</Text>
                  {opened ? (
                    <View style={styles.big}>
                      <Card99Card code={opened.code} title={opened.title} position={opened.position} media={media} width={280} />
                      <Card99Goals goals={opened.goals} />
                    </View>
                  ) : null}
                  <View style={styles.grid}>
                    {g.cards.map((c) => (
                      <Card99Tile
                        key={c.code}
                        card={c}
                        media={media}
                        own={own}
                        open={open === c.code}
                        onPress={() => setOpen(open === c.code ? null : c.code)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  big: { alignItems: 'center', gap: 8 },
});
