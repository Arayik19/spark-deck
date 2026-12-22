import {useState} from 'react';
import {OPTION_LABEL_MAX} from '@spark-deck/shared';
import {Text, View, Pressable, TextInput, StyleSheet} from 'react-native';
import {type, radii, colors, borders, shadows, spacing, touchTarget} from '@/theme';

type AddOptionProps = {
  onAdd: (label: string) => void;
};

/** A text field for adding an option by hand, for choices that don't start from a prompt. */
export const AddOption = ({onAdd}: AddOptionProps) => {
  const [label, setLabel] = useState('');
  const canAdd = label.trim().length > 0;

  const handleAdd = () => {
    if (!canAdd) return;

    onAdd(label);
    setLabel('');
  };

  return (
    <View style={styles.row}>
      <TextInput
        value={label}
        returnKeyType="done"
        style={styles.input}
        submitBehavior="submit"
        placeholder="Add an option"
        maxLength={OPTION_LABEL_MAX}
        placeholderTextColor={colors.muted}
        onChangeText={setLabel}
        onSubmitEditing={handleAdd}
      />

      <Pressable
        disabled={!canAdd}
        accessibilityRole="button"
        accessibilityState={{disabled: !canAdd}}
        onPress={handleAdd}
        style={({pressed}) => [styles.add, pressed && styles.pressed, !canAdd && styles.disabled]}
      >
        <Text style={styles.addText}>Add</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: spacing.md},
  input: {
    ...type.body,
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget + 8,
    paddingHorizontal: spacing.lg,
    color: colors.ink,
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.sm,
  },
  add: {
    minHeight: touchTarget + 8,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.sm,
    boxShadow: shadows.small,
  },
  pressed: {boxShadow: shadows.none, transform: [{translateX: 3}, {translateY: 3}]},
  disabled: {opacity: 0.4, boxShadow: shadows.none},
  addText: {...type.bodyStrong, color: colors.ink},
});
