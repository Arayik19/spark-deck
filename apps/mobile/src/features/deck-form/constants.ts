import type {DeckMode, DeckVibe, DeckConstraint} from '@spark-deck/shared';

export const MODE_LABELS: Record<DeckMode, string> = {
  spark: 'Spark ideas',
  choose: 'Help me choose',
};

export const VIBE_LABELS: Record<DeckVibe, string> = {
  wild: 'Wild',
  playful: 'Playful',
  practical: 'Practical',
};

export const CONSTRAINT_LABELS: Record<DeckConstraint, string> = {
  'low-budget': 'Low budget',
  'little-time': 'Little time',
  'beginner-skills': 'Beginner skills',
};
