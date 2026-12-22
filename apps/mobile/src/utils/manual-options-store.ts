import type {Option} from '@spark-deck/shared';

import {restoreOptions} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/** Options typed in on the Hand screen, for choices that don't start from a prompt. */
export const manualOptionsStore = createStoredValue<Option[]>(
  'manual-options:v1',
  restoreOptions,
  () => [],
);
