import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {chip, chipText, pressedControl} from '@/styles/controls';

export const styles = StyleSheet.create({
  wrap: {gap: spacing.sm},
  label: {...type.label, color: colors.muted},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  chip: {...chip, paddingHorizontal: spacing.lg},
  selected: {backgroundColor: colors.blue},
  pressed: pressedControl,
  chipText,
  selectedText: {color: colors.white},
});
