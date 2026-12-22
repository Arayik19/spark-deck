import {useState} from 'react';
import {OPTION_LABEL_MAX} from '@spark-deck/shared';
import {Text, View, Pressable, TextInput} from 'react-native';
import {colors} from '@/theme';
import {styles} from './add-option.styles';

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
