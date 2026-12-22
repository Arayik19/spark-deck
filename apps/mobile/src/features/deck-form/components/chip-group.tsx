import {Text, View, Pressable} from 'react-native';
import {styles} from './chip-group.styles';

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
