import type {Card} from '@spark-deck/shared';
import type {SwipeDirection, SwipeableCardHandle} from '@/components/swipeable-card';

import {useRef, useState} from 'react';
import * as Haptics from 'expo-haptics';
import {KEPT_IDEA_MAX} from '@spark-deck/shared';
import {Text, View, TextInput, useWindowDimensions} from 'react-native';
import {colors} from '@/theme';
import {HandTray} from './hand-tray';
import {styles} from './spark-pile.styles';
import {PromptCard} from '@/components/prompt-card';
import {ActionButton} from '@/components/action-button';
import {SwipeableCard} from '@/components/swipeable-card';
import {useKeyboardVisible} from '../hooks/use-keyboard-visible';

// Below this window height (small phones, and the web demo's phone frame on a
// laptop) the card gives up its playing-card proportions and some margin, so
// long prompts still fit.
const COMPACT_BELOW = 770;

type SparkPileProps = {
  /** The top card, or undefined once the pile is empty. */
  card?: Card;
  total: number;
  /** Zero-based position of `card` in the pile. */
  position: number;
  keptCount: number;
  canChoose: boolean;
  /** Options typed in on the Hand screen. */
  typedCount: number;
  onChoose: () => void;
  onDiscard: () => void;
  onOpenHand: () => void;
  onKeep: (idea: string) => void;
};

/**
 * The swipeable prompt pile with the idea input, Keep/Discard buttons and
 * the hand filling up below them.
 * Holds no session data: the route passes the current card in and saves
 * the result of each keep or discard.
 */
export const SparkPile = ({
  card,
  total,
  position,
  canChoose,
  keptCount,
  typedCount,
  onKeep,
  onChoose,
  onDiscard,
  onOpenHand,
}: SparkPileProps) => {
  const [idea, setIdea] = useState('');
  const {height} = useWindowDimensions();
  const isKeyboardVisible = useKeyboardVisible();
  const isCompact = height < COMPACT_BELOW;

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
      <View style={[styles.stage, isCompact && styles.stageCompact]}>
        <View style={[styles.pile, isCompact && styles.pileCompact]}>
          <View style={[styles.backCard, styles.backCardFar]} />

          <View style={[styles.backCard, styles.backCardNear]} />

          {card ? (
            <SwipeableCard key={card.id} ref={cardRef} onSwipe={handleSwipe}>
              <PromptCard
                card={card}
                total={total}
                position={position + 1}
                style={[styles.topCard, isCompact && styles.topCardCompact]}
              />
            </SwipeableCard>
          ) : null}
        </View>
      </View>

      <View style={[styles.controls, isCompact && styles.controlsCompact]}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>What idea does this card give you?</Text>

          {/* The keyboard leaves little room, so only the card, the field and
              the buttons stay while typing. */}
          {isKeyboardVisible ? null : (
            <Text style={styles.fieldHelp}>You’ll pick a winner from your ideas.</Text>
          )}

          <TextInput
            value={idea}
            returnKeyType="done"
            style={styles.input}
            maxLength={KEPT_IDEA_MAX}
            placeholderTextColor={colors.muted}
            placeholder="Type your idea (optional)"
            accessibilityLabel="What idea does this card give you?"
            onSubmitEditing={handleKeep}
            onChangeText={handleChangeIdea}
          />
        </View>

        <View style={styles.buttons}>
          <ActionButton label="Discard" onPress={handleDiscard} />

          <ActionButton
            color={colors.blue}
            textColor={colors.white}
            label={idea.trim() ? 'Keep idea' : 'Keep card'}
            onPress={handleKeep}
          />
        </View>

        {isKeyboardVisible ? null : (
          <HandTray
            canChoose={canChoose}
            keptCount={keptCount}
            typedCount={typedCount}
            onChoose={onChoose}
            onOpenHand={onOpenHand}
          />
        )}
      </View>
    </View>
  );
};
