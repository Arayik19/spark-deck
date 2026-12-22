import type {Option} from '@spark-deck/shared';

import {useState} from 'react';
import {Text, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {ActionButton} from '@/components/action-button';
import {type, colors, borders, spacing, cardSurface, touchTarget} from '@/theme';

type FullHandProps = {
  kept: Option[];
  onChoose: () => void;
  onOpenHand: () => void;
  onStartNewHand: () => void;
};

/** Takes the pile's place once the hand is full: drawing is over, time to choose. */
export const FullHand = ({kept, onChoose, onOpenHand, onStartNewHand}: FullHandProps) => {
  const [isConfirming, setIsConfirming] = useState(false);

  // Clearing can't be undone, so the first press only asks.
  const handleNewHand = () => {
    if (isConfirming) onStartNewHand();
    else setIsConfirming(true);
  };

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your hand is full</Text>

        <Text style={styles.body}>
          Now play your {kept.length} cards head-to-head until one is left.
        </Text>

        <View style={styles.list}>
          {kept.map((option, index) => (
            <View key={option.id} style={[styles.item, index > 0 && styles.divider]}>
              <Text numberOfLines={2} style={styles.itemText}>
                {option.label}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.row}>
          <ActionButton color={colors.orange} label="Pick a winner" onPress={onChoose} />
        </View>

        <View style={styles.row}>
          <ActionButton label="See your hand" onPress={onOpenHand} />
        </View>

        <Pressable style={styles.link} accessibilityRole="button" onPress={handleNewHand}>
          <Text style={styles.linkText} accessibilityLiveRegion="polite">
            {isConfirming ? `Tap again to remove these ${kept.length} cards` : 'Start a new hand'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  content: {flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md},
  title: {...type.title, color: colors.ink},
  body: {...type.body, color: colors.muted},
  list: {...cardSurface, marginTop: spacing.sm, paddingHorizontal: spacing.lg},
  item: {paddingVertical: spacing.md},
  divider: {borderTopWidth: borders.width, borderColor: borders.color},
  itemText: {...type.bodyStrong, color: colors.ink},
  footer: {gap: spacing.md, padding: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm},
  row: {flexDirection: 'row'},
  link: {minHeight: touchTarget, alignItems: 'center', justifyContent: 'center'},
  linkText: {
    ...type.bodyStrong,
    textAlign: 'center',
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
