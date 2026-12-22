import type {Option} from '@spark-deck/shared';

import {Text, View, Pressable, StyleSheet} from 'react-native';
import {OptionCard} from '@/components/option-card';
import {type, radii, colors, borders, spacing, touchTarget} from '@/theme';

type HandGridProps = {
  options: Option[];
  onRemove: (id: string) => void;
};

// A gentle alternating tilt, like cards fanned on a table.
const TILTS = [-2, 1.5, 1, -1.5];

/** Kept ideas and typed-in options in two columns, each with a Remove button. */
export const HandGrid = ({options, onRemove}: HandGridProps) => {
  if (options.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          No cards yet. Draw some prompts, or add your options below.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {options.map((option, index) => (
        <View key={option.id} style={styles.cell}>
          <OptionCard option={option} tilt={TILTS[index % TILTS.length]} />

          <Pressable
            hitSlop={4}
            style={styles.remove}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${option.label}`}
            onPress={() => onRemove(option.id)}
          >
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg},
  // Two columns: each cell takes half the row minus half the gap.
  cell: {width: '47%', flexGrow: 1, gap: spacing.sm},
  remove: {
    minHeight: touchTarget,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  removeText: {...type.caption, color: colors.muted, textDecorationLine: 'underline'},
  empty: {
    borderWidth: borders.width,
    borderColor: borders.color,
    borderStyle: 'dashed',
    borderRadius: radii.card,
    padding: spacing.xl,
  },
  emptyText: {...type.body, color: colors.muted, textAlign: 'center'},
});
