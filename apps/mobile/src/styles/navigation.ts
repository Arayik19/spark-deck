import type {TextStyle, ViewStyle} from 'react-native';

import {fonts, colors, borders} from '@/theme';

// Expo Router treats every file in src/app as a screen, so the layouts there
// can't have a style file next to them. Their styles live here.

export const paperScene = {backgroundColor: colors.paper} as const satisfies ViewStyle;

export const inkScene = {backgroundColor: colors.ink} as const satisfies ViewStyle;

export const tabBar = {
  backgroundColor: colors.white,
  // A top border eats into the bar's fixed height and clips the
  // labels, so the ink rule is drawn as a zero-blur shadow instead.
  borderTopWidth: 0,
  boxShadow: `0 -${borders.width}px 0 ${borders.color}`,
} as const satisfies ViewStyle;

export const tabBarLabel = {
  fontFamily: fonts.bodySemiBold,
  fontSize: 11,
} as const satisfies TextStyle;
