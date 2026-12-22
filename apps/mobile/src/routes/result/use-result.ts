import type {GutCheck} from '@spark-deck/shared';

import {useEffect, useCallback} from 'react';
import {
  setGutCheck,
  recordDecision,
  createTournament,
  tournamentWinner,
  tournamentRunnerUp,
  decisionFromTournament,
  restoreDecisionHistory,
} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {createStoredValue} from '@/utils/stored-value';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';

/** Every finished decision, newest first, with its gut check. */
const historyStore = createStoredValue('decision-history:v1', restoreDecisionHistory, () => []);

/**
 * Result screen state: the finished bracket's winner and runner-up. The
 * decision is saved to the history as soon as the screen opens, and the gut
 * check is added to it when the user picks one.
 */
export const useResult = () => {
  const tournament = useStoredValue(tournamentStore);
  const history = useStoredValue(historyStore);

  const winner = tournament ? tournamentWinner(tournament) : undefined;
  const runnerUp = tournament ? tournamentRunnerUp(tournament) : undefined;
  const saved = history.find((decision) => decision.id === tournament?.id);

  useEffect(() => {
    const decision = tournament && decisionFromTournament(tournament);

    if (decision) historyStore.set((current) => recordDecision(current, decision));
  }, [tournament]);

  const setGut = useCallback(
    (gutCheck: GutCheck) => {
      if (tournament) historyStore.set((current) => setGutCheck(current, tournament.id, gutCheck));
    },
    [tournament],
  );

  /** Deals the same options again in a new order. */
  const replay = useCallback(() => {
    if (tournament) {
      tournamentStore.set(createTournament(tournament.options, {id: newId('decision:')}));
    }
  }, [tournament]);

  /** Plays the winner against the runner-up once more. */
  const rematch = useCallback(() => {
    if (winner && runnerUp) {
      tournamentStore.set(createTournament([winner, runnerUp], {id: newId('decision:')}));
    }
  }, [winner, runnerUp]);

  return {winner, runnerUp, gutCheck: saved?.gutCheck, setGut, replay, rematch};
};
