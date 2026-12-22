import type {TextStyle, ViewStyle} from 'react-native';

import {type, radii, colors, borders, shadows, spacing} from '@/theme';

/** The base card surface: white, thick ink outline, hard shadow. */
export const cardSurface = {
  backgroundColor: colors.white,
  borderWidth: borders.width,
  borderColor: borders.color,
  borderRadius: radii.card,
  boxShadow: shadows.card,
} as const satisfies ViewStyle;

/** A flat, dashed card shown where a list has nothing in it yet. */
export const emptyCard = {
  ...cardSurface,
  boxShadow: shadows.none,
  borderStyle: 'dashed',
  padding: spacing.xl,
} as const satisfies ViewStyle;

/** An outlined label. Set the background where it is used. */
export const pill = {
  borderWidth: borders.width,
  borderColor: borders.color,
  borderRadius: radii.pill,
  paddingHorizontal: spacing.md,
  paddingVertical: spacing.xs,
} as const satisfies ViewStyle;

export const pillText = {...type.label, color: colors.ink} as const satisfies TextStyle;

export const smallPill = {
  ...pill,
  paddingHorizontal: spacing.sm,
  paddingVertical: 2,
} as const satisfies ViewStyle;

export const smallPillText = {...pillText, fontSize: 10} as const satisfies TextStyle;

/** The orange number on the right of a `screenHeader`. */
export const countBadge = {
  ...pill,
  minWidth: 36,
  alignItems: 'center',
  backgroundColor: colors.orange,
} as const satisfies ViewStyle;
