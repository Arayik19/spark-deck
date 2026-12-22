import {StyleSheet} from 'react-native';
import {textField, pressedControl, disabledControl} from '@/styles/controls';
import {type, radii, colors, spacing, borders, shadows, touchTarget} from '@/theme';

export const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: spacing.md},
  input: {...textField, flex: 1, minWidth: 0},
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
  pressed: pressedControl,
  disabled: disabledControl,
  addText: {...type.bodyStrong, color: colors.ink},
});
