import type {PastHand} from '@spark-deck/shared';

import {Text, View, Pressable} from 'react-native';
import {formatDay} from '@/utils/format-day';
import {styles} from './past-hand-list.styles';

type PastHandListProps = {
  hands: PastHand[];
  onOpen: (id: string) => void;
};

/** Hands put away earlier, newest first: when, which ideas and from which deck. */
export const PastHandList = ({hands, onOpen}: PastHandListProps) => {
  return (
    <View style={styles.list}>
      {hands.map(({id, options, savedAt, deckTitle}) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityHint="Opens the hand"
          onPress={() => onOpen(id)}
          style={({pressed}) => [styles.card, pressed && styles.pressed]}
        >
          <View style={styles.header}>
            <Text style={styles.caption}>{formatDay(savedAt)}</Text>

            <Text style={styles.caption}>
              {options.length === 1 ? '1 card' : `${options.length} cards`}
            </Text>
          </View>

          <Text numberOfLines={3} style={styles.ideas}>
            {options.map((option) => option.label).join(' / ')}
          </Text>

          <Text numberOfLines={1} style={styles.caption}>
            From {deckTitle}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};
