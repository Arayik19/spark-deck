import type {Option} from '@spark-deck/shared';

import {Text, View, Pressable} from 'react-native';
import {styles} from './hand-grid.styles';
import {OptionCard} from '@/components/option-card';

type HandGridProps = {
  options: Option[];
  /** Leave out for a hand that can't be changed. */
  onRemove?: (id: string) => void;
};

// A gentle alternating tilt, like cards fanned on a table.
const TILTS = [-2, 1.5, 1, -1.5];

/** Kept ideas and typed-in options in two columns, with Remove buttons if they can go. */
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

          {onRemove ? (
            <Pressable
              hitSlop={4}
              style={styles.remove}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${option.label}`}
              onPress={() => onRemove(option.id)}
            >
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
};
