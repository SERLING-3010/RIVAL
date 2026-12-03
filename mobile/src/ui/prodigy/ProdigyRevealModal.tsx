// «Ver revelación»: repite la secuencia de la carta ganada sobre un fondo oscuro. Mientras está abierta,
// es la única carta animada de la pantalla. Con «reducir movimiento» se ve la carta final enseguida.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CardFaceData } from '../../domain/cardModels';
import type { KarmaSide, ProdigyCode } from '../../domain/prodigyModels';
import { PRODIGY_POWER } from '../../domain/prodigyModels';
import { font, MIN_TOUCH } from '../theme';
import { faceProps } from './cardData';
import { ProdigyCard } from './ProdigyCard';

type Props = { code: ProdigyCode; face: CardFaceData; karma: KarmaSide; onClose: () => void };

const noop = () => undefined; // la secuencia termina sola; se cierra con el botón

export function ProdigyRevealModal({ code, face, karma, onClose }: Props) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.back}>
        <ProdigyCard power={PRODIGY_POWER[code]} karma={karma} {...faceProps(face)} width={260} onRevealed={noop} />
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar la revelación"
          style={styles.close}
        >
          <Text style={styles.closeText}>Cerrar</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center', gap: 16 },
  close: { minHeight: MIN_TOUCH, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#EAF5EE', fontSize: font.body, fontWeight: '600' },
});
