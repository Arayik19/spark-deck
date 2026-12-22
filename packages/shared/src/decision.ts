import type {Tournament} from './tournament';

import {z} from 'zod';
import {RoundSchema, OptionSchema, tournamentWinner, tournamentRunnerUp} from './tournament';

/** How the user felt about the winner: the gut check on the Result screen. */
export const GUT_CHECKS = ['relieved', 'unsure', 'letDown'] as const;
export const GutCheckSchema = z.enum(GUT_CHECKS);
export type GutCheck = z.infer<typeof GutCheckSchema>;

/** The most decisions kept in the history. Older ones drop off. */
export const DECISION_HISTORY_MAX = 50;

/** A finished decision, saved to the history. */
export const DecisionSchema = z.object({
  id: z.string().min(1),
  decidedAt: z.iso.datetime(),
  winner: OptionSchema,
  runnerUp: OptionSchema,
  options: z.array(OptionSchema).min(2),
  rounds: z.array(RoundSchema).min(1),
  gutCheck: GutCheckSchema.optional(),
});

export type Decision = z.infer<typeof DecisionSchema>;

/** Turns a finished bracket into a decision, or undefined if it is not finished. */
export const decisionFromTournament = (
  tournament: Tournament,
  now: Date = new Date(),
): Decision | undefined => {
  const winner = tournamentWinner(tournament);
  const runnerUp = tournamentRunnerUp(tournament);

  if (!winner || !runnerUp) return undefined;

  return {
    id: tournament.id,
    decidedAt: now.toISOString(),
    winner,
    runnerUp,
    options: tournament.options,
    rounds: tournament.rounds,
  };
};

/**
 * Adds a decision to the front of the history. Saving one that is already
 * there keeps the saved copy, so opening a result twice is harmless.
 */
export const recordDecision = (history: readonly Decision[], decision: Decision): Decision[] => {
  if (history.some((saved) => saved.id === decision.id)) return [...history];

  return [decision, ...history].slice(0, DECISION_HISTORY_MAX);
};

/** Saves the gut check for a decision in the history. */
export const setGutCheck = (
  history: readonly Decision[],
  id: string,
  gutCheck: GutCheck,
): Decision[] => {
  return history.map((decision) => (decision.id === id ? {...decision, gutCheck} : decision));
};

/** How many decisions got each gut check. Unanswered ones count for none. */
export const gutCheckCounts = (history: readonly Decision[]): Record<GutCheck, number> => {
  const counts: Record<GutCheck, number> = {relieved: 0, unsure: 0, letDown: 0};

  for (const {gutCheck} of history) {
    if (gutCheck) counts[gutCheck] += 1;
  }

  return counts;
};

/** The finished bracket behind a decision, so its result can be opened again. */
export const tournamentFromDecision = ({id, rounds, options}: Decision): Tournament => {
  return {id, rounds, options};
};

/** Rebuilds the saved history, dropping any entry that is no longer valid. */
export const restoreDecisionHistory = (saved: unknown): Decision[] | null => {
  if (!Array.isArray(saved)) return null;

  return saved.flatMap((entry) => {
    const parsed = DecisionSchema.safeParse(entry);

    return parsed.success ? [parsed.data] : [];
  });
};
