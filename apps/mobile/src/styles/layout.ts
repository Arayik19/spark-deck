import type {ViewStyle} from 'react-native';

import {colors, spacing, touchTarget} from '@/theme';

/** Takes all the space its parent has left. */
export const fill = {flex: 1} as const satisfies ViewStyle;

/** The paper background behind a full screen. */
export const screen = {
  flex: 1,
  backgroundColor: colors.paper,
} as const satisfies ViewStyle;

/** The bar at the top of a screen: back link, title, and a slot on the right. */
export const screenHeader = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: spacing.xl,
  paddingVertical: spacing.sm,
} as const satisfies ViewStyle;

/** Makes a text link tall enough to tap comfortably. */
export const textLinkArea = {
  minHeight: touchTarget,
  justifyContent: 'center',
} as const satisfies ViewStyle;

/** Two columns of cards. Use `cardGridCell` for each cell. */
export const cardGrid = {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: spacing.lg,
} as const satisfies ViewStyle;

// Each cell takes half the row minus half the gap.
export const cardGridCell = {width: '47%', flexGrow: 1} as const satisfies ViewStyle;

/** The scrolling part of a screen, inside its `contentContainerStyle`. */
export const screenContent = {
  padding: spacing.xl,
  gap: spacing.lg,
} as const satisfies ViewStyle;

/** The buttons fixed to the bottom of a screen. */
export const screenFooter = {
  paddingHorizontal: spacing.xl,
  paddingVertical: spacing.lg,
} as const satisfies ViewStyle;

/** An inline "are you sure?" row: the question, then its answers. */
export const confirmRow = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xs,
} as const satisfies ViewStyle;
