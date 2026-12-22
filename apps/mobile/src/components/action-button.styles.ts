import {StyleSheet} from 'react-native';
import {pressedControl, disabledControl} from '@/styles/controls';
import {type, radii, spacing, borders, shadows, touchTarget} from '@/theme';

export const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: touchTarget + 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  pressed: pressedControl,
  disabled: disabledControl,
  label: {...type.heading},
});
