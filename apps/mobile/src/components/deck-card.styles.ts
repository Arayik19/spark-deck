import {StyleSheet} from 'react-native';
import {pressedCard} from '@/styles/controls';
import {type, radii, colors, spacing, borders} from '@/theme';
import {smallPill, cardSurface, smallPillText} from '@/styles/surfaces';

export const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    gap: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  pressed: pressedCard,
  back: {
    width: 44,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.sm,
    transform: [{rotate: '-4deg'}],
  },
  backActive: {backgroundColor: colors.orange},
  count: {...type.heading, color: colors.white},
  countActive: {color: colors.ink},
  text: {flex: 1, gap: spacing.xs},
  title: {...type.heading, color: colors.ink},
  details: {...type.caption, color: colors.muted},
  pill: {...smallPill, backgroundColor: colors.orange},
  pillText: smallPillText,
});
