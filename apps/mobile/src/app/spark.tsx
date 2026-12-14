import type {SwipeableCardHandle, SwipeDirection} from '@/components/swipeable-card';

import * as Haptics from 'expo-haptics';
import {useRef, useState} from 'react';
import {KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import {KEPT_IDEA_MAX} from '@spark-deck/shared';
import {ActionButton} from '@/components/action-button';
import {PromptCard} from '@/components/prompt-card';
import {SwipeableCard} from '@/components/swipeable-card';
import {useSparkSession} from '@/features/spark/use-spark-session';
import {borders, cardSurface, colors, radii, spacing, touchTarget, type} from '@/theme';

const SparkScreen = () => {
  const [idea, setIdea] = useState('');
  const {card, hand, position, pileSize, keep, discard} = useSparkSession();

  const cardRef = useRef<SwipeableCardHandle>(null);
  // The swipe callback is captured by a UI-thread worklet when the drag
  // starts, so it reads the idea from a ref rather than a stale closure.
  const ideaRef = useRef(idea);
  ideaRef.current = idea;

  // Swipes and buttons both end up here once the card has flown off.
  const handleSwipe = (direction: SwipeDirection) => {
    if (direction === 'right') {
      keep(ideaRef.current);

      if (process.env.EXPO_OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else {
      discard();
    }

    setIdea('');
  };

  const handleKeep = () => cardRef.current?.swipe('right');

  const handleDiscard = () => cardRef.current?.swipe('left');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* RN difference: the keyboard covers content instead of resizing the
          viewport, so on iOS we pad the screen by the keyboard's height. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            hitSlop={8}
            style={styles.back}
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>Spark</Text>

          <View style={styles.kept} accessibilityLabel={`${hand.length} kept`}>
            <Text style={styles.keptText}>Kept {hand.length}</Text>
          </View>
        </View>

        <View style={styles.stage}>
          <View style={styles.pile}>
            <View style={[styles.backCard, styles.backCardFar]} />

            <View style={[styles.backCard, styles.backCardNear]} />

            {card ? (
              <SwipeableCard key={card.id} ref={cardRef} onSwipe={handleSwipe}>
                <PromptCard
                  card={card}
                  total={pileSize}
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
            style={styles.input}
            returnKeyType="done"
            maxLength={KEPT_IDEA_MAX}
            placeholderTextColor={colors.muted}
            placeholder="What does it make you think of?"
            onChangeText={setIdea}
            onSubmitEditing={handleKeep}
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SparkScreen;

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  flex: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  back: {minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.ink},
  title: {...type.heading, color: colors.ink},
  kept: {
    backgroundColor: colors.orange,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  keptText: {...type.label, color: colors.ink},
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
