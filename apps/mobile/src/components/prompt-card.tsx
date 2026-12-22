import type {Card} from '@spark-deck/shared';
import type {StyleProp, ViewStyle} from 'react-native';

import {Text, View, StyleSheet} from 'react-native';
import {type, radii, colors, spacing, cardSurface} from '@/theme';

export type PromptCardFill = 'white' | 'blue' | 'orange';

type PromptCardProps = {
  card: Card;
  tilt?: number;
  total?: number;
  position?: number;
  fill?: PromptCardFill;
  style?: StyleProp<ViewStyle>;
};

const fillColors = {
  white: {background: colors.white, text: colors.ink, muted: colors.muted},
  blue: {background: colors.blue, text: colors.white, muted: colors.white},
  orange: {background: colors.orange, text: colors.ink, muted: colors.ink},
} as const satisfies Record<PromptCardFill, {background: string; text: string; muted: string}>;

// Prompts are capped at 80 characters (CARD_PROMPT_MAX). Longer prompts get a
// smaller size so they fit in five lines on a 320pt-wide phone. On iOS and
// Android `adjustsFontSizeToFit` shrinks the text further instead of clipping
// it when large accessibility font sizes need more room.
const PROMPT_MAX_LINES = 5;

const promptSize = (prompt: string) => {
  if (prompt.length <= 40) return {fontSize: 28, lineHeight: 34};

  if (prompt.length <= 60) return {fontSize: 24, lineHeight: 30};

  return {fontSize: 21, lineHeight: 27};
};

/**
 * A prompt card from the deck: category pill, prompt, optional hint and a
 * "3 / 40" counter. `tilt` is in degrees, for stacked and hand layouts.
 */
export const PromptCard = ({
  card,
  style,
  total,
  position,
  tilt = 0,
  fill = 'white',
}: PromptCardProps) => {
  const palette = fillColors[fill];
  const showCounter = position !== undefined && total !== undefined;

  return (
    <View
      accessibilityRole="summary"
      accessibilityLabel={`${card.category} card. ${card.prompt}${card.hint ? `. ${card.hint}` : ''}`}
      style={[
        styles.card,
        {backgroundColor: palette.background, transform: [{rotate: `${tilt}deg`}]},
        style,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{card.category}</Text>
        </View>

        {showCounter ? (
          <Text style={[styles.counter, {color: palette.muted}]}>
            {position} / {total}
          </Text>
        ) : null}
      </View>

      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        numberOfLines={PROMPT_MAX_LINES}
        style={[styles.prompt, promptSize(card.prompt), {color: palette.text}]}
      >
        {card.prompt}
      </Text>

      {card.hint ? (
        <Text numberOfLines={2} style={[styles.hint, {color: palette.muted}]}>
          {card.hint}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    borderRadius: radii.cardLarge,
    aspectRatio: 0.72,
    width: '100%',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  pill: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillText: {...type.label, color: colors.ink},
  counter: {...type.caption},
  prompt: {...type.title, flex: 1},
  hint: {...type.body},
});
