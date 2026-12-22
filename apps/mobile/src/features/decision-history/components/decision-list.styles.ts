import type {ColorValue} from 'react-native';
import type {GutCheck} from '@spark-deck/shared';

import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {pressedCard} from '@/styles/controls';
import {smallPill, cardSurface} from '@/styles/surfaces';

export const pillColors: Record<GutCheck, {text: ColorValue; background: ColorValue}> = {
  relieved: {text: colors.ink, background: colors.orange},
  unsure: {text: colors.ink, background: colors.white},
  letDown: {text: colors.white, background: colors.ink},
};

export const styles = StyleSheet.create({
  list: {gap: spacing.lg},
  card: {...cardSurface, gap: spacing.sm, padding: spacing.lg},
  pressed: pressedCard,
  header: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {...type.caption, color: colors.muted},
  winner: {...type.heading, color: colors.ink},
  unanswered: {...type.caption, color: colors.blue, textDecorationLine: 'underline'},
  pill: smallPill,
  pillText: {...type.label, fontSize: 10},
});
