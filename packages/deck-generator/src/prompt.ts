import type {DeckVibe, DeckMode, DeckRequest, DeckConstraint} from '@spark-deck/shared';

import {
  CARD_HINT_MAX,
  DECK_TITLE_MAX,
  CARD_PROMPT_MAX,
  GENERATED_DECK_MIN_CARDS,
  GENERATED_DECK_MAX_CARDS,
} from '@spark-deck/shared';

const MODE_BRIEF: Record<DeckMode, string> = {
  spark:
    'The user wants more ideas. Each card is a prompt that pushes them toward a new, different idea.',
  choose:
    'The user is choosing between options. Each card is a prompt that helps them surface options, compare them or test their gut, without choosing for them.',
};

const VIBE_BRIEF: Record<DeckVibe, string> = {
  wild: 'Wild: bold, surprising, a little absurd. Push past the safe answer.',
  playful: 'Playful: light and fun, like a party game.',
  practical: 'Practical: grounded and doable this week.',
};

const CONSTRAINT_BRIEF: Record<DeckConstraint, string> = {
  'low-budget': 'They have little or no money to spend.',
  'little-time': 'They only have an hour or two.',
  'beginner-skills': 'They have no special skills or tools.',
};

/** Stable across requests, so it can be cached and reviewed on its own. */
export const DECK_SYSTEM_PROMPT = `You write prompt cards for Spark Deck, a card-based creativity app.

A deck has a short title (at most ${DECK_TITLE_MAX} characters) and ${GENERATED_DECK_MIN_CARDS} to ${GENERATED_DECK_MAX_CARDS} cards. Each card has:
- category: one of constraint (add a limit), reversal (flip the obvious), remix (combine two things), memory (draw on the past), scale (go much bigger or smaller), subtraction (take something away). Use at least four different categories.
- prompt: one short, concrete instruction or question about the user's situation, at most ${CARD_PROMPT_MAX} characters.
- hint: optional nudge that helps them start, at most ${CARD_HINT_MAX} characters.

Write every card about the user's own situation, never generic advice. Keep cards distinct from each other. Plain text only: no emoji, no numbering, no quotation marks around prompts.`;

/** The user turn: the topic plus the refinements they tapped. */
export const buildDeckPrompt = (request: DeckRequest, alreadyDealt: string[] = []): string => {
  const lines = [
    `What they are stuck on: ${request.topic}`,
    MODE_BRIEF[request.mode],
    `Vibe: ${VIBE_BRIEF[request.vibe]}`,
  ];

  if (request.constraints.length > 0) {
    lines.push(
      `Constraints: ${request.constraints.map((item) => CONSTRAINT_BRIEF[item]).join(' ')}`,
    );
  }

  if (alreadyDealt.length > 0) {
    lines.push(
      `These cards are already in the deck. Write new cards that do not repeat them:\n${alreadyDealt.map((prompt) => `- ${prompt}`).join('\n')}`,
    );
  }

  return lines.join('\n\n');
};
