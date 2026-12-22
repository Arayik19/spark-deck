import {useCallback} from 'react';
import {
  flipCoin,
  isFinished,
  pickWinner,
  currentMatch,
  tournamentProgress,
} from '@spark-deck/shared';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';

/**
 * Decide screen state: the bracket dealt from the Hand. Saved after every
 * pick, so a decision survives the app being closed halfway.
 */
export const useDecide = () => {
  const tournament = useStoredValue(tournamentStore);

  /** Records a pick. Returns true when that pick finished the bracket. */
  const pick = useCallback((id: string) => {
    tournamentStore.set((current) => current && pickWinner(current, id));

    const next = tournamentStore.get();

    return next !== null && isFinished(next);
  }, []);

  /** Settles the match with a coin. Returns the coin's pick and whether that finished the bracket. */
  const flip = useCallback(() => {
    const current = tournamentStore.get();

    if (!current) return {finished: false};

    const {tournament, winner} = flipCoin(current);
    tournamentStore.set(tournament);

    return {winner, finished: isFinished(tournament)};
  }, []);

  return {
    match: tournament ? currentMatch(tournament) : undefined,
    progress: tournament ? tournamentProgress(tournament) : undefined,
    finished: tournament !== null && isFinished(tournament),
    pick,
    flip,
  };
};
