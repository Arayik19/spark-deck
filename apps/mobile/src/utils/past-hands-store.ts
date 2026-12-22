import type {PastHand} from '@spark-deck/shared';

import {restorePastHands} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** Hands put away by "Start a new hand", newest first. */
export const pastHandsStore = createStoredValue<PastHand[]>(
  'past-hands:v1',
  restorePastHands,
  () => [],
);
