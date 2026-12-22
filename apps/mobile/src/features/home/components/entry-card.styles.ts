import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {cardSurface} from '@/styles/surfaces';
import {pressedCard} from '@/styles/controls';

export const styles = StyleSheet.create({
  card: {...cardSurface, gap: spacing.sm, padding: spacing.xl, minHeight: 150},
  // Pressing pushes the card "down" into its shadow.
  pressed: pressedCard,
  label: {...type.label, color: colors.white},
  title: {...type.title, color: colors.white},
  description: {...type.body, color: colors.white},
});
