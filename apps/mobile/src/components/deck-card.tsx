import {Text, View, Pressable} from 'react-native';
import {styles} from './deck-card.styles';

type DeckCardProps = {
  title: string;
  cardCount: number;
  isActive: boolean;
  keptCount: number;
  onPress: () => void;
};

/** One deck in a list: a small face-down card with its card count, the title and what was kept. */
export const DeckCard = ({title, isActive, cardCount, keptCount, onPress}: DeckCardProps) => {
  const details = keptCount > 0 ? `${cardCount} cards, ${keptCount} kept` : `${cardCount} cards`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play ${title}. ${details}${isActive ? '. In play' : ''}`}
      onPress={onPress}
      style={({pressed}) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.back, isActive && styles.backActive]}>
        <Text style={[styles.count, isActive && styles.countActive]}>{cardCount}</Text>
      </View>

      <View style={styles.text}>
        <Text numberOfLines={2} style={styles.title}>
          {title}
        </Text>

        <Text style={styles.details}>{details}</Text>
      </View>

      {isActive ? (
        <View style={styles.pill}>
          <Text style={styles.pillText}>In play</Text>
        </View>
      ) : null}
    </Pressable>
  );
};
