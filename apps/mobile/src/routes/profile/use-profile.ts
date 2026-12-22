import type {Decision} from '@spark-deck/shared';

import {gutCheckCounts, DECISION_HISTORY_MAX, tournamentFromDecision} from '@spark-deck/shared';
import {useDecks} from '@/hooks/use-decks';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';
import {decisionHistoryStore} from '@/utils/decision-history-store';

/** Puts a past decision's bracket back in play, for the Result screen to show. */
const open = (decision: Decision) => {
  tournamentStore.set(tournamentFromDecision(decision));
};

/** Profile tab state: past decisions and the numbers above them, all from this device. */
export const useProfile = () => {
  const {decks} = useDecks();
  const decisions = useStoredValue(decisionHistoryStore);

  const decided = decisions.length;
  const kept = decks.reduce((total, {keptCount}) => total + keptCount, 0);
  const stats = [
    // The history drops its oldest entries at the cap, so the real count may be higher.
    {label: 'Decisions', value: decided < DECISION_HISTORY_MAX ? `${decided}` : `${decided}+`},
    {label: 'Ideas in hand', value: `${kept}`},
    {label: 'Relieved', value: `${gutCheckCounts(decisions).relieved}`},
  ];

  return {stats, decisions, open};
};
