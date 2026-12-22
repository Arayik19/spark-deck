import {StyleSheet} from 'react-native';
import {type, radii, colors, spacing} from '@/theme';
import {smallPill, cardSurface, smallPillText} from '@/styles/surfaces';

export const styles = StyleSheet.create({
  card: {...cardSurface, padding: spacing.lg, gap: spacing.sm, minHeight: 150},
  large: {borderRadius: radii.cardLarge, padding: spacing.xl, gap: spacing.md, minHeight: 0},
  pill: {...smallPill, alignSelf: 'flex-start', backgroundColor: colors.white},
  pillText: smallPillText,
  label: {...type.heading, flexShrink: 1},
  labelLarge: {...type.title, flexShrink: 1},
  prompt: {...type.caption},
});
