import type {Option} from '@spark-deck/shared';

import {Text, View, Pressable, StyleSheet} from 'react-native';
import {OptionCard} from '@/components/option-card';
import {type, radii, colors, borders, shadows} from '@/theme';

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

const BADGE = 64;

const styles = StyleSheet.create({
  matchup: {flex: 1, gap: BADGE / 2, justifyContent: 'center'},
  slot: {flex: 1, maxHeight: 280},
  pressed: {transform: [{scale: 0.97}]},
  // The ink shadow vanishes on the ink arena, so cards get a white one.
  card: {flex: 1, boxShadow: `6px 6px 0 ${colors.white}`},
  badge: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    width: BADGE,
    height: BADGE,
    marginTop: -BADGE / 2,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    borderWidth: borders.width,
    borderColor: colors.white,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  badgeText: {...type.heading, color: colors.white},
});
