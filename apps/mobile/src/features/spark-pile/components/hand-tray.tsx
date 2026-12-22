import {HAND_LIMIT} from '@spark-deck/shared';
import {Text, View, Pressable, StyleSheet} from 'react-native';
import {ActionButton} from '@/components/action-button';
import {type, colors, borders, spacing, touchTarget} from '@/theme';

type HandTrayProps = {
  keptCount: number;
  onChoose: () => void;
  onOpenHand: () => void;
};

const SLOTS = Array.from({length: HAND_LIMIT}, (_, index) => index);

const progressText = (keptCount: number) => {
  if (keptCount === 0) return `Keep 2 to ${HAND_LIMIT}`;

  if (keptCount === 1) return 'Keep 1 more';

  return `${keptCount} of ${HAND_LIMIT} kept`;
};

/**
 * The hand at the bottom of Spark: a slot for each card that can be kept,
 * and the way on to Decide once there are two to choose between.
 */
export const HandTray = ({keptCount, onChoose, onOpenHand}: HandTrayProps) => {
  return (
    <View style={styles.tray}>
      <Pressable
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${progressText(keptCount)}. Open your hand`}
        onPress={onOpenHand}
        style={({pressed}) => [styles.hand, pressed && styles.pressed]}
      >
        <View style={styles.slots}>
          {SLOTS.map((slot) => (
            <View key={slot} style={[styles.slot, slot < keptCount && styles.slotFilled]} />
          ))}
        </View>

        <Text style={styles.progress}>{progressText(keptCount)}</Text>
      </Pressable>

      <ActionButton
        color={colors.orange}
        label="Pick a winner"
        isDisabled={keptCount < 2}
        onPress={onChoose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tray: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: borders.width,
    borderColor: borders.color,
  },
  hand: {minHeight: touchTarget, justifyContent: 'center', gap: spacing.xs},
  pressed: {opacity: 0.7},
  slots: {flexDirection: 'row', gap: spacing.xs},
  slot: {
    width: 14,
    height: 20,
    borderWidth: borders.width,
    borderColor: colors.muted,
    borderStyle: 'dashed',
    borderRadius: 4,
  },
  slotFilled: {
    borderStyle: 'solid',
    borderColor: borders.color,
    backgroundColor: colors.orange,
  },
  progress: {...type.caption, color: colors.ink},
});
