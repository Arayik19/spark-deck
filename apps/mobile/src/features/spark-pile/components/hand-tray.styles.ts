import {StyleSheet} from 'react-native';
import {textLinkArea} from '@/styles/layout';
import {type, colors, spacing, borders} from '@/theme';

export const styles = StyleSheet.create({
  tray: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: borders.width,
    borderColor: borders.color,
  },
  hand: {...textLinkArea, gap: spacing.xs},
  pressed: {opacity: 0.7},
  slots: {flexDirection: 'row', gap: spacing.xs},
  slot: {
    width: 14,
    height: 20,
    borderWidth: borders.width,
    borderColor: colors.muted,
    borderStyle: 'dashed',
    borderRadius: 4,
  },
  slotFilled: {
    borderStyle: 'solid',
    borderColor: borders.color,
    backgroundColor: colors.orange,
  },
  progress: {...type.caption, color: colors.ink},
});
