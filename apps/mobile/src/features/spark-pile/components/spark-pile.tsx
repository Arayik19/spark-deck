import type {Card} from '@spark-deck/shared';
import type {SwipeDirection, SwipeableCardHandle} from '@/components/swipeable-card';

import {useRef, useState} from 'react';
import * as Haptics from 'expo-haptics';
import {KEPT_IDEA_MAX} from '@spark-deck/shared';
import {View, TextInput, StyleSheet} from 'react-native';
import {PromptCard} from '@/components/prompt-card';
import {ActionButton} from '@/components/action-button';
import {SwipeableCard} from '@/components/swipeable-card';
import {type, radii, colors, borders, spacing, cardSurface, touchTarget} from '@/theme';

type SparkPileProps = {
  /** The top card, or undefined once the pile is empty. */
  card?: Card;
  total: number;
  /** Zero-based position of `card` in the pile. */
  position: number;
  onDiscard: () => void;
  onKeep: (idea: string) => void;
};

/**
 * The swipeable prompt pile with the idea input and Keep/Discard buttons.
 * Holds no session data: the route passes the current card in and saves
 * the result of each keep or discard.
 */
export const SparkPile = ({card, total, position, onKeep, onDiscard}: SparkPileProps) => {
  const [idea, setIdea] = useState('');

  const cardRef = useRef<SwipeableCardHandle>(null);
  // The swipe callback is captured by a UI-thread worklet when the drag
  // starts, so it reads the idea from a ref rather than a stale closure.
  const ideaRef = useRef(idea);

  const handleChangeIdea = (text: string) => {
    ideaRef.current = text;
    setIdea(text);
  };

  // Swipes and buttons both end up here once the card has flown off.
  const handleSwipe = (direction: SwipeDirection) => {
    if (direction === 'right') {
      onKeep(ideaRef.current);

      if (process.env.EXPO_OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else {
      onDiscard();
    }

    handleChangeIdea('');
  };

  const handleKeep = () => cardRef.current?.swipe('right');

  const handleDiscard = () => cardRef.current?.swipe('left');

  return (
    <View style={styles.flex}>
      <View style={styles.stage}>
        <View style={styles.pile}>
          <View style={[styles.backCard, styles.backCardFar]} />

          <View style={[styles.backCard, styles.backCardNear]} />

          {card ? (
            <SwipeableCard key={card.id} ref={cardRef} onSwipe={handleSwipe}>
              <PromptCard
                card={card}
                total={total}
                style={styles.topCard}
                position={position + 1}
              />
            </SwipeableCard>
          ) : null}
        </View>
      </View>

      <View style={styles.controls}>
        <TextInput
          value={idea}
          returnKeyType="done"
          style={styles.input}
          maxLength={KEPT_IDEA_MAX}
          placeholderTextColor={colors.muted}
          placeholder="What does it make you think of?"
          onSubmitEditing={handleKeep}
          onChangeText={handleChangeIdea}
        />

        <View style={styles.buttons}>
          <ActionButton label="Discard" onPress={handleDiscard} />

          <ActionButton
            label="Keep"
            color={colors.blue}
            textColor={colors.white}
            onPress={handleKeep}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  stage: {flex: 1, padding: spacing.xl, justifyContent: 'center'},
  // The pile is sized by the available height so the card never pushes the
  // input and buttons off small screens.
  pile: {height: '100%', maxWidth: '100%', aspectRatio: 0.72, alignSelf: 'center'},
  backCard: {...cardSurface, ...StyleSheet.absoluteFill, borderRadius: radii.cardLarge},
  backCardFar: {backgroundColor: colors.orange, transform: [{rotate: '5deg'}]},
  backCardNear: {backgroundColor: colors.blue, transform: [{rotate: '-3deg'}]},
  topCard: {height: '100%'},
  controls: {gap: spacing.lg, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg},
  input: {
    ...type.body,
    minHeight: touchTarget + 8,
    paddingHorizontal: spacing.lg,
    color: colors.ink,
    backgroundColor: colors.white,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.sm,
  },
  buttons: {flexDirection: 'row', gap: spacing.lg},
});
