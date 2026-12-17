import {starterDeck} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** The id of the deck Spark and Hand play with. */
export const activeDeckIdStore = createStoredValue<string>(
  'active-deck:v1',
  (saved) => (typeof saved === 'string' && saved !== '' ? saved : null),
  () => starterDeck.id,
);
