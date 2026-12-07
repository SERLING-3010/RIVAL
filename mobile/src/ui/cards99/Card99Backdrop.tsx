// Lámina del reverso de una Carta 99: el mismo fondo de carboncillo y el mismo marco dorado del
// frente, sin silueta ni datos, a lo ancho de su contenedor (el reverso grande o el chico).
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card99Canvas } from './Card99Canvas';
import { lookFor } from './look';

export function Card99Backdrop({ code }: { code: string }) {
  const [width, setWidth] = useState(0);
  const look = lookFor(code);
  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      pointerEvents="none"
      testID="card99-backdrop"
    >
      {width > 0 && look ? (
        <Card99Canvas width={width} code={code} title={look.title} position={look.position} media={null} bare />
      ) : null}
    </View>
  );
}
