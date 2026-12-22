import type {TextStyle, ViewStyle} from 'react-native';

import {type, radii, colors, borders, shadows, spacing, touchTarget} from '@/theme';

/** Pressing pushes a card "down" into its shadow. */
export const pressedCard = {
  boxShadow: shadows.small,
  transform: [{translateX: 3}, {translateY: 3}],
} as const satisfies ViewStyle;

/** Same as `pressedCard`, for buttons and chips with the small shadow. */
export const pressedControl = {
  boxShadow: shadows.none,
  transform: [{translateX: 3}, {translateY: 3}],
} as const satisfies ViewStyle;

export const disabledControl = {
  opacity: 0.4,
  boxShadow: shadows.none,
} as const satisfies ViewStyle;

/** A rounded button for picking one of a few values. */
export const chip = {
  minHeight: touchTarget,
  justifyContent: 'center',
  backgroundColor: colors.white,
  borderWidth: borders.width,
  borderColor: borders.color,
  borderRadius: radii.pill,
  boxShadow: shadows.small,
} as const satisfies ViewStyle;

export const chipText = {
  ...type.bodyStrong,
  fontSize: 14,
  color: colors.ink,
} as const satisfies TextStyle;

/** A single-line text input. */
export const textField = {
  ...type.body,
  minHeight: touchTarget + 8,
  paddingHorizontal: spacing.lg,
  color: colors.ink,
  backgroundColor: colors.white,
  borderWidth: borders.width,
  borderColor: borders.color,
  borderRadius: radii.sm,
} as const satisfies TextStyle;
