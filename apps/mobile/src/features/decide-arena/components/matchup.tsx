import type {Option} from '@spark-deck/shared';

import {Text, View, Pressable} from 'react-native';
import {styles} from './matchup.styles';
import {OptionCard} from '@/components/option-card';

type MatchupProps = {
  a: Option;
  b: Option;
  onPick: (id: string) => void;
};

/** Two option cards head to head with a VS badge between them. Tap a card to pick it. */
export const Matchup = ({a, b, onPick}: MatchupProps) => {
  return (
    <View style={styles.matchup}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Pick ${a.label}`}
        onPress={() => onPick(a.id)}
        style={({pressed}) => [styles.slot, pressed && styles.pressed]}
      >
        <OptionCard option={a} tilt={-1.5} size="large" style={styles.card} />
      </Pressable>

      <View pointerEvents="none" style={styles.badge}>
        <Text style={styles.badgeText}>VS</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Pick ${b.label}`}
        onPress={() => onPick(b.id)}
        style={({pressed}) => [styles.slot, pressed && styles.pressed]}
      >
        <OptionCard option={b} tilt={1.5} size="large" fill="orange" style={styles.card} />
      </Pressable>
    </View>
  );
};
