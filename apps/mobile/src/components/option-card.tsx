import type {Option} from '@spark-deck/shared';
import type {StyleProp, ViewStyle} from 'react-native';

import {Text, View} from 'react-native';
import {styles} from './option-card.styles';
import {cardFills} from '@/styles/card-fills';

export type OptionCardFill = 'white' | 'blue' | 'orange';

export type OptionCardSize = 'small' | 'large';

type OptionCardProps = {
  tilt?: number;
  option: Option;
  fill?: OptionCardFill;
  size?: OptionCardSize;
  style?: StyleProp<ViewStyle>;
};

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
  const palette = cardFills[fill];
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
