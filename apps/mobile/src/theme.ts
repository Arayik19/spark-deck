import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import type { TextStyle, ViewStyle } from 'react-native';

// Design tokens for the "playing card" look (see the project brief).
// Values are plain numbers and strings so they drop straight into
// StyleSheet.create. Units are density-independent points, not CSS px.

export const colors = {
  ink: '#15171C',
  paper: '#EEF0F4',
  blue: '#2F5BFF',
  orange: '#FF7A1A',
  muted: '#5A5F6B',
  white: '#FFFFFF',
} as const;

// On iOS and Android, a custom font's weight is picked by its family name,
// not by `fontWeight`. Each face is loaded under its own name, so always set
// `fontFamily` from here and leave `fontWeight` unset.
export const fonts = {
  heading: 'SpaceGrotesk_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

// Passed to useFonts in the root layout. Keys must match `fonts` above.
export const fontAssets = {
  [fonts.heading]: SpaceGrotesk_700Bold,
  [fonts.body]: Inter_400Regular,
  [fonts.bodyMedium]: Inter_500Medium,
  [fonts.bodySemiBold]: Inter_600SemiBold,
} satisfies Record<(typeof fonts)[keyof typeof fonts], number>;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  pill: 999,
  sm: 12,
  card: 24,
  cardLarge: 26,
} as const;

export const borders = {
  width: 2,
  color: colors.ink,
} as const;

// `boxShadow` works on both platforms with the New Architecture. A hard shadow
// has zero blur, so it renders as a solid offset block like a stacked card.
export const shadows = {
  card: `6px 6px 0 ${colors.ink}`,
  small: `3px 3px 0 ${colors.ink}`,
  none: 'none',
} as const;

export const touchTarget = 44;

export const type = {
  display: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 40 },
  title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

// The base card surface: white, thick ink outline, hard shadow.
export const cardSurface = {
  backgroundColor: colors.white,
  borderWidth: borders.width,
  borderColor: borders.color,
  borderRadius: radii.card,
  boxShadow: shadows.card,
} as const satisfies ViewStyle;

export const theme = {
  colors,
  fonts,
  spacing,
  radii,
  borders,
  shadows,
  touchTarget,
  type,
  cardSurface,
} as const;
