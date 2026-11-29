// Pizarra del DT (Sprint 33): su formación preferida dibujada con tiza sobre una cancha.

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { formationLines, STYLE_LABEL } from '../../domain/coachModels';
import { font } from '../theme';

const W = 300;
const H = 190;
const CHALK = 'rgba(255,255,255,0.85)';

export function FormationBoard({ formation, style }: { formation: string | null; style: string | null }) {
  const lines = formationLines(formation);
  const dots = lines.flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => ({
      x: (W * (i + 1)) / (count + 1),
      y: H - 22 - (row * (H - 44)) / Math.max(lines.length - 1, 1),
      key: `${row}-${i}`,
    })),
  );
  return (
    <View
      style={styles.box}
      accessible
      accessibilityLabel={`Pizarra: formación ${formation ?? 'sin definir'}`}
    >
      <Svg width={W} height={H}>
        <Rect
          x={1}
          y={1}
          width={W - 2}
          height={H - 2}
          rx={10}
          fill="#1F3B2D"
          stroke={CHALK}
          strokeWidth={1.5}
        />
        <Line
          x1={10}
          y1={H / 2}
          x2={W - 10}
          y2={H / 2}
          stroke={CHALK}
          strokeOpacity={0.35}
          strokeDasharray="6 5"
        />
        <Circle cx={W / 2} cy={H / 2} r={22} fill="none" stroke={CHALK} strokeOpacity={0.35} />
        <Rect
          x={W / 2 - 50}
          y={H - 30}
          width={100}
          height={28}
          fill="none"
          stroke={CHALK}
          strokeOpacity={0.35}
        />
        {dots.map((d) => (
          <Circle key={d.key} cx={d.x} cy={d.y} r={8} fill="none" stroke={CHALK} strokeWidth={2.5} />
        ))}
      </Svg>
      <Text style={styles.caption}>
        {formation ?? 'Sin formación'}
        {style ? ` · ${STYLE_LABEL[style] ?? style}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 6 },
  caption: { color: '#EAF5EE', fontSize: font.body, fontWeight: '800' },
});
