import {StyleSheet} from 'react-native';
import {cardSurface} from '@/styles/surfaces';
import {type, colors, spacing, shadows} from '@/theme';

export const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: spacing.md},
  tile: {
    ...cardSurface,
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    boxShadow: shadows.small,
  },
  value: {...type.title, color: colors.ink},
  label: {...type.caption, color: colors.muted},
});
