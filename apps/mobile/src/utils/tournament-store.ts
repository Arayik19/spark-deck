import type {Tournament} from '@spark-deck/shared';

import {restoreTournament} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** The bracket being played in Decide, or the last one played. */
export const tournamentStore = createStoredValue<Tournament | null>(
  'decide-tournament:v1',
  restoreTournament,
  () => null,
);
