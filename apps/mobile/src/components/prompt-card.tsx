import type {Card} from '@spark-deck/shared';
import type {StyleProp, ViewStyle} from 'react-native';

import {Text, View} from 'react-native';
import {cardFills} from '@/styles/card-fills';
import {styles, promptSize} from './prompt-card.styles';

export type PromptCardFill = 'white' | 'blue' | 'orange';

type PromptCardProps = {
  card: Card;
  tilt?: number;
  total?: number;
  position?: number;
  fill?: PromptCardFill;
  style?: StyleProp<ViewStyle>;
};

// `promptSize` picks a font size that fits a prompt in this many lines.
const PROMPT_MAX_LINES = 5;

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
  const palette = cardFills[fill];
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
