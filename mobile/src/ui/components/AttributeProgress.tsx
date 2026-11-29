// Mis atributos (Sprint 30): cada uno con su barra hacia el siguiente punto y cuánto pesa en la media.

import { StyleSheet, Text, View } from 'react-native';

import type { Attribute, AttributeKind } from '../../domain/attributeModels';
import { ATTRIBUTE_NAME, KIND_LABEL, progressText } from '../../domain/attributeModels';
import { font } from '../theme';

interface Props {
  kind: AttributeKind;
  attributes: Attribute[];
  calibrationLeft: number;
  note?: string; // la carta del DT explica sus propias reglas
}

export function AttributeProgress({ kind, attributes, calibrationLeft, note }: Props) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Atributos · {KIND_LABEL[kind]}</Text>
      <Text style={styles.note}>
        {note ??
          'Suben despacio: victoria +4 %, empate +1 %, derrota −2 %, y lo que te califica un compañero en cada partido, de −16 % a +16 %. Con media 75 o más sube a la mitad de ritmo, y con 85 o más, a un cuarto.'}
        {calibrationLeft > 0 ? ` Te quedan ${calibrationLeft} partidos de calibración: cuentan ×3.` : ''}
      </Text>
      {attributes.map((a) => (
        <View
          key={a.code}
          style={styles.row}
          accessible
          accessibilityLabel={`${ATTRIBUTE_NAME[a.code] ?? a.code} ${a.value}, ${progressText(a)}`}
        >
          <Text style={styles.value}>{a.value}</Text>
          <View style={styles.middle}>
            <Text style={styles.code}>
              {a.code} <Text style={styles.name}>{ATTRIBUTE_NAME[a.code] ?? ''}</Text>
            </Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${a.progress}%` }]} />
            </View>
          </View>
          <Text style={styles.pct}>{a.progress} %</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, gap: 8 },
  title: { color: '#EAF5EE', fontSize: font.body, fontWeight: '800' },
  note: { color: '#9DB8A8', fontSize: font.small, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  value: { color: '#EAF5EE', fontSize: 22, fontWeight: '900', width: 32, textAlign: 'right' },
  middle: { flex: 1, gap: 4 },
  code: { color: '#EAF5EE', fontSize: font.small, fontWeight: '800' },
  name: { color: '#9DB8A8', fontWeight: '500' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#1D3A29', overflow: 'hidden' },
  fill: { height: 8, backgroundColor: '#2BD46B' },
  pct: { color: '#9DB8A8', fontSize: font.small, width: 40, textAlign: 'right' },
});
