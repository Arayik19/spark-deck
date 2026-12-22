import {colors} from '@/theme';

type CardFillColors = {text: string; muted: string; background: string};

/** Background and text colors that go together on a filled card. */
export const cardFills = {
  white: {background: colors.white, text: colors.ink, muted: colors.muted},
  blue: {background: colors.blue, text: colors.white, muted: colors.white},
  orange: {background: colors.orange, text: colors.ink, muted: colors.ink},
} as const satisfies Record<string, CardFillColors>;
