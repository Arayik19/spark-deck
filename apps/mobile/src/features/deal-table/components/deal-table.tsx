import type {Card} from '@spark-deck/shared';

import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {DealtCard} from './dealt-card';
import {type, colors, spacing} from '@/theme';

type DealTableProps = {
  cards: Card[];
  isDealing: boolean;
};

// A gentle alternating tilt, like the Hand grid.
const TILTS = [-2, 1.5, 1, -1.5];

/** The cards dealt so far, each landing as it arrives, plus a "dealing" marker. */
export const DealTable = ({cards, isDealing}: DealTableProps) => {
  return (
    <View style={styles.table}>
      <View style={styles.grid}>
        {cards.map((card, index) => (
          <View key={card.id} style={styles.cell}>
            <DealtCard card={card} tilt={TILTS[index % TILTS.length] ?? 0} />
          </View>
        ))}
      </View>

      {isDealing ? (
        <View style={styles.dealing} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.ink} />

          <Text style={styles.dealingText}>
            {cards.length === 0 ? 'Shuffling…' : `Dealt ${cards.length}…`}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  table: {gap: spacing.xl},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg},
  // Two columns: each cell takes half the row minus half the gap.
  cell: {width: '47%', flexGrow: 1},
  dealing: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'center'},
  dealingText: {...type.bodyStrong, color: colors.muted},
});
