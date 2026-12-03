// Quién dirige y quién pita el partido: el DT de cada equipo (Sprint 37, con su DT invitado) y el árbitro.

import { StyleSheet, Text } from 'react-native';

import type { Contract } from '../../domain/contractModels';
import { coachLines } from '../../domain/contractModels';
import { colors, font } from '../theme';

export function MatchPeople({ contract }: { contract: Contract }) {
  return (
    <>
      {coachLines(contract).map((line) => (
        <Text key={line} style={styles.line}>
          {line}
        </Text>
      ))}
      {contract.referee ? (
        <Text style={styles.line}>
          Árbitro: {contract.referee.display_name}
          {contract.referee.status === 'PENDING' ? ' (por aceptar)' : ''}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  line: { color: colors.text, fontSize: font.small },
});
