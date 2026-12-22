import type {Decision} from '@spark-deck/shared';

import {restoreDecisionHistory} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** Every finished decision, newest first, with its gut check. */
export const decisionHistoryStore = createStoredValue<Decision[]>(
  'decision-history:v1',
  restoreDecisionHistory,
  () => [],
);
