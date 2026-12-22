import type {Option} from '@spark-deck/shared';

import {useState} from 'react';
import {Text, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {ActionButton} from '@/components/action-button';
import {type, colors, borders, spacing, cardSurface, touchTarget} from '@/theme';

type FullHandProps = {
  /** The kept cards and any options typed in on the Hand screen. */
  options: Option[];
  onChoose: () => void;
  onOpenHand: () => void;
  onStartNewHand: () => void;
};

/** Takes the pile's place once the hand is full: drawing is over, time to choose. */
export const FullHand = ({options, onChoose, onOpenHand, onStartNewHand}: FullHandProps) => {
  const [isConfirming, setIsConfirming] = useState(false);

  // This screen stays mounted under Hand and Decide, so drop an open question
  // on the way out.
  const handleChoose = () => {
    setIsConfirming(false);
    onChoose();
  };

  const handleOpenHand = () => {
    setIsConfirming(false);
    onOpenHand();
  };

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your hand is full</Text>

        <Text style={styles.body}>
          Now play your {options.length} cards head-to-head until one is left.
        </Text>

        <View style={styles.list}>
          {options.map((option, index) => (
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
          <ActionButton color={colors.orange} label="Pick a winner" onPress={handleChoose} />
        </View>

        <View style={styles.row}>
          <ActionButton label="See your hand" onPress={handleOpenHand} />
        </View>

        {/* Clearing can't be undone, so it asks first. "Yes" sits away from the
            middle, where the second tap of a double tap lands. */}
        {isConfirming ? (
          <View style={styles.confirm} accessibilityLiveRegion="polite">
            <Text style={styles.question}>Remove all {options.length}?</Text>

            <Pressable
              style={styles.link}
              accessibilityRole="button"
              onPress={() => setIsConfirming(false)}
            >
              <Text style={styles.linkText}>Cancel</Text>
            </Pressable>

            <Pressable style={styles.link} accessibilityRole="button" onPress={onStartNewHand}>
              <Text style={[styles.linkText, styles.yes]}>Yes, remove</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            style={[styles.link, styles.newHand]}
            onPress={() => setIsConfirming(true)}
          >
            <Text style={styles.linkText}>Start a new hand</Text>
          </Pressable>
        )}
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
  link: {minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm},
  newHand: {alignSelf: 'center'},
  confirm: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  question: {...type.caption, flex: 1, color: colors.ink},
  yes: {color: colors.ink},
  linkText: {
    ...type.bodyStrong,
    textAlign: 'center',
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
