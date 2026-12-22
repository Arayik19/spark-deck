import {StyleSheet} from 'react-native';
import {cardSurface} from '@/styles/surfaces';
import {type, colors, spacing, shadows} from '@/theme';
import {chip, chipText, pressedControl} from '@/styles/controls';

export const styles = StyleSheet.create({
  wrap: {gap: spacing.md},
  question: {...type.heading, color: colors.ink},
  chips: {flexDirection: 'row', gap: spacing.sm},
  chip: {...chip, flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm},
  chipSelected: {backgroundColor: colors.orange},
  pressed: pressedControl,
  chipText,
  advice: {...cardSurface, boxShadow: shadows.small, padding: spacing.lg, gap: spacing.md},
  adviceText: {...type.body, color: colors.ink},
  runnerUp: {...type.bodyStrong, color: colors.ink},
  rematch: {flexDirection: 'row'},
});
