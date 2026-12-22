import type {Card} from './card';
import type {KeptCard} from './spark-session';

import {z} from 'zod';
import {CardSchema} from './card';
import {shuffle} from './spark-session';

export const OPTION_LABEL_MAX = 200;

/** One thing to choose between: a kept idea or an option typed in by hand. */
export const OptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(OPTION_LABEL_MAX),
  card: CardSchema.optional(),
});

export type Option = z.infer<typeof OptionSchema>;

/** How a match was settled: the user tapped a card or flipped a coin. */
export const PickMethodSchema = z.enum(['pick', 'coin']);
export type PickMethod = z.infer<typeof PickMethodSchema>;

/**
 * Two options head to head. `b` is null for a bye: `a` goes through without
 * playing, so a bye is settled the moment it is created.
 */
export const MatchSchema = z.object({
  a: z.string().min(1),
  b: z.string().min(1).nullable(),
  winner: z.string().min(1).optional(),
  method: PickMethodSchema.optional(),
});

export type Match = z.infer<typeof MatchSchema>;

export const RoundSchema = z.object({matches: z.array(MatchSchema).min(1)});
export type Round = z.infer<typeof RoundSchema>;

/**
 * A single-elimination bracket. `rounds` is the full history: every round
 * played so far, with the last one in progress until a single option is left.
 */
export const TournamentSchema = z
  .object({
    id: z.string().min(1),
    options: z.array(OptionSchema).min(2),
    rounds: z.array(RoundSchema).min(1),
  })
  .refine((t) => new Set(t.options.map((option) => option.id)).size === t.options.length, {
    message: 'Option ids must be unique',
    path: ['options'],
  });

export type Tournament = z.infer<typeof TournamentSchema>;

type Random = () => number;

const byesSoFar = (rounds: readonly Round[]) => {
  return new Set(
    rounds.flatMap((round) => round.matches.filter((m) => m.b === null).map((m) => m.a)),
  );
};

/**
 * Pairs entrants in order. With an odd count one entrant sits the round out,
 * preferring the last one that has not had a bye yet, so the same option is
 * not waved through round after round.
 */
const pairUp = (entrants: readonly string[], previous: readonly Round[]): Round => {
  const players = [...entrants];
  let bye: string | undefined;

  if (players.length % 2 === 1) {
    const hadBye = byesSoFar(previous);
    let index = players.length - 1;

    while (index > 0 && hadBye.has(players[index] as string)) index--;

    if (hadBye.has(players[index] as string)) index = players.length - 1;

    [bye] = players.splice(index, 1);
  }

  const matches: Match[] = [];

  for (let i = 0; i < players.length; i += 2) {
    matches.push({a: players[i] as string, b: players[i + 1] as string});
  }

  if (bye !== undefined) matches.push({a: bye, b: null, winner: bye});

  return {matches};
};

/** Starts a bracket from at least two options, in a shuffled order. */
export const createTournament = (
  options: readonly Option[],
  {id, random = Math.random}: {id: string; random?: Random},
): Tournament => {
  if (options.length < 2) throw new Error('A tournament needs at least two options');

  const ids = shuffle(
    options.map((option) => option.id),
    random,
  );

  return {id, options: [...options], rounds: [pairUp(ids, [])]};
};

const lastRound = (tournament: Tournament): Round => {
  return tournament.rounds[tournament.rounds.length - 1] as Round;
};

/** The winning option once the bracket is finished, otherwise undefined. */
export const tournamentWinner = (tournament: Tournament): Option | undefined => {
  const round = lastRound(tournament);
  const [only] = round.matches;

  if (round.matches.length !== 1 || !only?.winner || only.b === null) return undefined;

  return tournament.options.find((option) => option.id === only.winner);
};

/** The option that lost the final, once the bracket is finished. */
export const tournamentRunnerUp = (tournament: Tournament): Option | undefined => {
  const winner = tournamentWinner(tournament);
  const final = lastRound(tournament).matches[0];

  if (!winner || !final) return undefined;

  const loserId = final.a === winner.id ? final.b : final.a;

  return tournament.options.find((option) => option.id === loserId);
};

export const isFinished = (tournament: Tournament): boolean => {
  return tournamentWinner(tournament) !== undefined;
};

/** The next match to play, as a pair of options, or undefined when finished. */
export const currentMatch = (tournament: Tournament): {a: Option; b: Option} | undefined => {
  const match = lastRound(tournament).matches.find((m) => m.b !== null && !m.winner);

  if (!match) return undefined;

  const find = (id: string) => tournament.options.find((option) => option.id === id);
  const a = find(match.a);
  const b = find(match.b as string);

  return a && b ? {a, b} : undefined;
};

/**
 * Settles the current match in favour of `winnerId`. When that completes the
 * round, the winners are paired into the next one. Picking an option that is
 * not in the current match leaves the tournament unchanged.
 */
export const pickWinner = (
  tournament: Tournament,
  winnerId: string,
  method: PickMethod = 'pick',
): Tournament => {
  const round = lastRound(tournament);
  const index = round.matches.findIndex((m) => m.b !== null && !m.winner);
  const match = round.matches[index];

  if (!match || (match.a !== winnerId && match.b !== winnerId)) return tournament;

  const matches = round.matches.map((m, i) => (i === index ? {...m, winner: winnerId, method} : m));
  const rounds = [...tournament.rounds.slice(0, -1), {matches}];
  const winners = matches.map((m) => m.winner);

  if (winners.some((w) => w === undefined) || winners.length === 1) {
    return {...tournament, rounds};
  }

  return {...tournament, rounds: [...rounds, pairUp(winners as string[], rounds)]};
};

/**
 * Settles a close call at random: heads for the top card, tails for the
 * bottom. Returns the coin's pick too, so the screen can say who it chose.
 */
export const flipCoin = (
  tournament: Tournament,
  random: Random = Math.random,
): {tournament: Tournament; winner?: Option} => {
  const match = currentMatch(tournament);

  if (!match) return {tournament};

  const winner = random() < 0.5 ? match.a : match.b;

  return {tournament: pickWinner(tournament, winner.id, 'coin'), winner};
};

/**
 * How far along the bracket is. A knockout between N options always takes
 * N - 1 matches, byes not counted, so the progress bar is exact from the start.
 */
export const tournamentProgress = (tournament: Tournament) => {
  const played = tournament.rounds
    .flatMap((round) => round.matches)
    .filter((m) => m.b !== null && m.winner).length;
  const total = tournament.options.length - 1;

  return {played, total, round: tournament.rounds.length};
};

/** Rebuilds a saved bracket, or returns null if the saved data is not valid. */
export const restoreTournament = (saved: unknown): Tournament | null => {
  const parsed = TournamentSchema.safeParse(saved);

  return parsed.success ? parsed.data : null;
};

/** Rebuilds a saved list of options, or returns null if it is not valid. */
export const restoreOptions = (saved: unknown): Option[] | null => {
  return z.array(OptionSchema).safeParse(saved).data ?? null;
};

/** Turns a card into an option. The idea the user jotted down wins over the prompt. */
export const optionFromCard = ({
  id,
  card,
  idea,
}: {
  id: string;
  card: Card;
  idea?: string;
}): Option => {
  const label = idea?.trim() || card.prompt;

  return {id, label: label.slice(0, OPTION_LABEL_MAX), card};
};

const KEPT_OPTION_PREFIX = 'kept:';

/**
 * The kept cards as options to choose between. Each is identified by its
 * position in the hand, since the same prompt can be kept twice once the
 * deck runs out.
 */
export const optionsFromHand = (hand: readonly KeptCard[]): Option[] => {
  return hand.map(({card, idea}, index) =>
    optionFromCard({id: `${KEPT_OPTION_PREFIX}${index}`, card, idea}),
  );
};

/** The hand position behind an option from `optionsFromHand`, or undefined for other options. */
export const handIndexFromOptionId = (id: string): number | undefined => {
  return id.startsWith(KEPT_OPTION_PREFIX)
    ? Number(id.slice(KEPT_OPTION_PREFIX.length))
    : undefined;
};
