// Emblemas de las cartas de hazaña (Sprint 31): dibujos de línea propios, uno por hazaña.

import Svg, { Path } from 'react-native-svg';

import type { EmblemKey } from '../../domain/featLooks';

const PATHS: Record<EmblemKey, string> = {
  ball: 'M12 3a9 9 0 1 0 .01 0M12 8l4 3-1.5 5h-5L8 11z',
  flame: 'M12 3c2 5 6 6 6 11a6 6 0 0 1-12 0c0-4 3-5 3-8 2 2 3 0 3-3z',
  bolt: 'M13 2 5 13h6l-1 9 9-12h-6z',
  target: 'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 11.5v1',
  crown: 'M3 18 5 7l5 5 2-7 2 7 5-5 2 11z',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
  wall: 'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
  star: 'M12 3l2.6 6 6.4.3-5 4.1 1.8 6.6-5.8-3.7-5.8 3.7L8 13.4 3 9.3 9.4 9z',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 21h8M7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5',
  head: 'M10 5a4 4 0 1 0 .01 0M3 21c0-5 4-7 7-7s7 2 7 7M19 3.5a2.5 2.5 0 1 0 .01 0',
  boot: 'M4 4h6v8l9 2c2 .5 2 4 0 4H4zM4 15h16',
  brain:
    'M12 5a3 3 0 0 0-6 1 3 3 0 0 0-1 6 3 3 0 0 0 3 5 3 3 0 0 0 4 2zM12 5a3 3 0 0 1 6 1 3 3 0 0 1 1 6 3 3 0 0 1-3 5 3 3 0 0 1-4 2',
  two: 'M8 5a4 4 0 1 0 .01 0M16 11a4 4 0 1 0 .01 0',
  three: 'M6 5a3 3 0 1 0 .01 0M18 5a3 3 0 1 0 .01 0M12 13a3 3 0 1 0 .01 0',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  peak: 'M3 20 9 8l4 6 3-5 5 11zM9 8l2 3',
  chain: 'M9 15 6 18a3 3 0 0 1-4-4l3-3M15 9l3-3a3 3 0 0 1 4 4l-3 3M8 16l8-8',
  hand: 'M7 21v-9L5 9a1.5 1.5 0 0 1 2.5-1.5L9 9V4a1.5 1.5 0 0 1 3 0v6-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v9c0 4-3 7-6 7z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  infinity: 'M7 9a3 3 0 1 0 0 6c3 0 7-6 10-6a3 3 0 1 1 0 6c-3 0-7-6-10-6z',
  shieldBall: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 9a3 3 0 1 0 .01 0',
  knight: 'M8 20h9M9 20c0-4 1-6 3-8-2 0-4-1-4-3l3-5 2 2c3 1 5 4 5 8v6M11 7h.01',
  sprout: 'M12 21V11M12 11c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z',
  armband: 'M4 8h16v8H4zM10 10.5a2 2 0 1 0 0 3',
  double: 'M3 5h7v4a3.5 3.5 0 0 1-7 0zM6.5 12.5V16M4 19h5M14 5h7v4a3.5 3.5 0 0 1-7 0zM17.5 12.5V16M15 19h5',
};

export function FeatEmblem({ kind, color, size = 78 }: { kind: EmblemKey; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={PATHS[kind]}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
