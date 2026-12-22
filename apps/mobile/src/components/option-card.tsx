import type {Option} from '@spark-deck/shared';
import type {StyleProp, ViewStyle} from 'react-native';

import {Text, View, StyleSheet} from 'react-native';
import {type, radii, colors, spacing, cardSurface} from '@/theme';

export type OptionCardFill = 'white' | 'blue' | 'orange';

export type OptionCardSize = 'small' | 'large';

type OptionCardProps = {
  tilt?: number;
  option: Option;
  fill?: OptionCardFill;
  size?: OptionCardSize;
  style?: StyleProp<ViewStyle>;
};

const fillColors = {
  white: {background: colors.white, text: colors.ink, muted: colors.muted},
  blue: {background: colors.blue, text: colors.white, muted: colors.white},
  orange: {background: colors.orange, text: colors.ink, muted: colors.ink},
} as const satisfies Record<OptionCardFill, {background: string; text: string; muted: string}>;

/**
 * One option to choose between: the idea in large type, with the category
 * pill and the prompt it came from when it started as a kept card.
 */
export const OptionCard = ({
  style,
  option,
  tilt = 0,
  fill = 'white',
  size = 'small',
}: OptionCardProps) => {
  const palette = fillColors[fill];
  const {card} = option;
  const showPrompt = card !== undefined && card.prompt !== option.label;
  const isLarge = size === 'large';

  return (
    <View
      accessibilityLabel={showPrompt ? `${option.label}. From: ${card.prompt}` : option.label}
      style={[
        styles.card,
        isLarge && styles.large,
        {backgroundColor: palette.background, transform: [{rotate: `${tilt}deg`}]},
        style,
      ]}
    >
      {card ? (
        <View style={styles.pill}>
          <Text style={styles.pillText}>{card.category}</Text>
        </View>
      ) : null}

      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        numberOfLines={isLarge ? 4 : 5}
        style={[isLarge ? styles.labelLarge : styles.label, {color: palette.text}]}
      >
        {option.label}
      </Text>

      {showPrompt ? (
        <Text numberOfLines={2} style={[styles.prompt, {color: palette.muted}]}>
          {card.prompt}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {...cardSurface, padding: spacing.lg, gap: spacing.sm, minHeight: 150},
  large: {borderRadius: radii.cardLarge, padding: spacing.xl, gap: spacing.md, minHeight: 0},
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillText: {...type.label, fontSize: 10, color: colors.ink},
  label: {...type.heading, flexShrink: 1},
  labelLarge: {...type.title, flexShrink: 1},
  prompt: {...type.caption},
});
