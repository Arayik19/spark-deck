import {Text, View, Pressable, StyleSheet} from 'react-native';
import {type, radii, colors, borders, shadows, spacing, cardSurface} from '@/theme';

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

const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    gap: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  pressed: {boxShadow: shadows.small, transform: [{translateX: 3}, {translateY: 3}]},
  back: {
    width: 44,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.sm,
    transform: [{rotate: '-4deg'}],
  },
  backActive: {backgroundColor: colors.orange},
  count: {...type.heading, color: colors.white},
  countActive: {color: colors.ink},
  text: {flex: 1, gap: spacing.xs},
  title: {...type.heading, color: colors.ink},
  details: {...type.caption, color: colors.muted},
  pill: {
    backgroundColor: colors.orange,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillText: {...type.label, fontSize: 10, color: colors.ink},
});
