import type {Deck} from '@spark-deck/shared';

import {restoreDecks} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** Decks generated with AI, newest first. */
export const aiDecksStore = createStoredValue<Deck[]>('ai-decks:v1', restoreDecks, () => []);
