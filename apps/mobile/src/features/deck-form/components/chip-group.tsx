import {Text, View, Pressable, StyleSheet} from 'react-native';
import {type, radii, colors, borders, shadows, spacing, touchTarget} from '@/theme';

type ChipGroupProps<T extends string> = {
  label: string;
  isMultiple?: boolean;
  options: readonly T[];
  selected: readonly T[];
  labels: Record<T, string>;
  onPress: (value: T) => void;
};

/**
 * A row of tappable pills. Single choice reads as a radio group, multiple
 * choice as a set of checkboxes, so screen readers announce them right.
 */
export const ChipGroup = <T extends string>({
  label,
  labels,
  options,
  selected,
  isMultiple = false,
  onPress,
}: ChipGroupProps<T>) => {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.chips} accessibilityRole={isMultiple ? undefined : 'radiogroup'}>
        {options.map((option) => {
          const isSelected = selected.includes(option);

          return (
            <Pressable
              key={option}
              accessibilityRole={isMultiple ? 'checkbox' : 'radio'}
              accessibilityState={isMultiple ? {checked: isSelected} : {selected: isSelected}}
              onPress={() => onPress(option)}
              style={({pressed}) => [
                styles.chip,
                isSelected && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.chipText, isSelected && styles.selectedText]}>
                {labels[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {gap: spacing.sm},
  label: {...type.label, color: colors.muted},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  selected: {backgroundColor: colors.blue},
  pressed: {boxShadow: shadows.none, transform: [{translateX: 3}, {translateY: 3}]},
  chipText: {...type.bodyStrong, fontSize: 14, color: colors.ink},
  selectedText: {color: colors.white},
});
