import type {TextStyle} from 'react-native';

import {type, colors} from '@/theme';

/** The large title at the top of a screen's content. */
export const screenTitle = {...type.display, color: colors.ink} as const satisfies TextStyle;

/** The small title in the middle of a `screenHeader`. */
export const headerTitle = {...type.heading, color: colors.ink} as const satisfies TextStyle;

/** The "Back" label in a `screenHeader`. */
export const headerBackText = {...type.bodyStrong, color: colors.ink} as const satisfies TextStyle;

export const subtitle = {...type.body, color: colors.muted} as const satisfies TextStyle;

/** Centered text that stands in for a missing list. */
export const emptyText = {
  ...type.body,
  color: colors.muted,
  textAlign: 'center',
} as const satisfies TextStyle;

/** A low-key text link, for actions such as "Remove". */
export const quietLinkText = {
  ...type.caption,
  color: colors.muted,
  textDecorationLine: 'underline',
} as const satisfies TextStyle;

/** The question in a `confirmRow`. */
export const confirmQuestion = {
  ...type.caption,
  flex: 1,
  color: colors.ink,
} as const satisfies TextStyle;
