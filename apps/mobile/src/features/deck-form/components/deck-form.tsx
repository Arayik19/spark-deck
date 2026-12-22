import type {DeckDraft} from '@spark-deck/shared';

import {Text, View, TextInput, StyleSheet} from 'react-native';
import {DECK_MODES, DECK_VIBES, DECK_TOPIC_MAX, DECK_CONSTRAINTS} from '@spark-deck/shared';
import {ChipGroup} from './chip-group';
import {type, colors, spacing, cardSurface} from '@/theme';
import {MODE_LABELS, VIBE_LABELS, CONSTRAINT_LABELS} from '../constants';

type DeckFormProps = {
  draft: DeckDraft;
  onTopicChange: (topic: string) => void;
  onModeChange: (mode: DeckDraft['mode']) => void;
  onVibeChange: (vibe: DeckDraft['vibe']) => void;
  onConstraintToggle: (constraint: DeckDraft['constraints'][number]) => void;
};

/** "What are you stuck on?" plus tappable refinements for an AI deck. */
export const DeckForm = ({
  draft,
  onModeChange,
  onVibeChange,
  onTopicChange,
  onConstraintToggle,
}: DeckFormProps) => {
  return (
    <View style={styles.wrap}>
      <View style={styles.topicCard}>
        <Text style={styles.question}>What are you stuck on?</Text>

        <TextInput
          multiline
          value={draft.topic}
          style={styles.input}
          maxLength={DECK_TOPIC_MAX}
          placeholderTextColor={colors.muted}
          accessibilityLabel="What are you stuck on?"
          placeholder="A birthday gift for my sister who has everything"
          onChangeText={onTopicChange}
        />

        <Text style={styles.counter}>
          {draft.topic.length}/{DECK_TOPIC_MAX}
        </Text>
      </View>

      <ChipGroup
        label="Mode"
        labels={MODE_LABELS}
        options={DECK_MODES}
        selected={[draft.mode]}
        onPress={onModeChange}
      />

      <ChipGroup
        label="Vibe"
        labels={VIBE_LABELS}
        options={DECK_VIBES}
        selected={[draft.vibe]}
        onPress={onVibeChange}
      />

      <ChipGroup
        isMultiple
        label="Constraints"
        labels={CONSTRAINT_LABELS}
        options={DECK_CONSTRAINTS}
        selected={draft.constraints}
        onPress={onConstraintToggle}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {gap: spacing.xl},
  topicCard: {...cardSurface, padding: spacing.lg, gap: spacing.sm},
  question: {...type.heading, color: colors.ink},
  // On Android a multiline TextInput centers its text vertically unless told otherwise.
  input: {...type.body, minHeight: 88, color: colors.ink, textAlignVertical: 'top', padding: 0},
  counter: {...type.caption, color: colors.muted, alignSelf: 'flex-end'},
});
