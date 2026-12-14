import type {Deck} from './deck';

import {DeckSchema} from './deck';
import starterDeckJson from './decks/starter.json';

/**
 * The built-in deck every user starts with: 40 prompts across the six
 * categories. Parsed at import time, so a bad edit to the JSON fails fast.
 */
export const starterDeck: Deck = DeckSchema.parse(starterDeckJson);
