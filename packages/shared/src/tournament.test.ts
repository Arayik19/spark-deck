import type {Option, Tournament} from './tournament';

import {it, expect, describe} from 'vitest';
import {
  flipCoin,
  isFinished,
  pickWinner,
  currentMatch,
  optionFromCard,
  restoreOptions,
  optionsFromHand,
  createTournament,
  tournamentWinner,
  restoreTournament,
  tournamentProgress,
  tournamentRunnerUp,
  handIndexFromOptionId,
} from './tournament';

const options = (count: number): Option[] =>
  Array.from({length: count}, (_, i) => ({id: `o${i + 1}`, label: `Option ${i + 1}`}));

// Keeps the shuffle in input order, so pairings are predictable.
const keepOrder = () => 0.999999;

const start = (count: number) => createTournament(options(count), {id: 't', random: keepOrder});

/** Plays the bracket to the end, always picking the option listed first. */
const playOut = (tournament: Tournament, pick: (a: string, b: string) => string = (a) => a) => {
  let current = tournament;
  let guard = 0;

  for (let match = currentMatch(current); match; match = currentMatch(current)) {
    current = pickWinner(current, pick(match.a.id, match.b.id));
    if (++guard > 100) throw new Error('bracket did not finish');
  }

  return current;
};

describe('createTournament', () => {
  it('needs at least two options', () => {
    expect(() => createTournament(options(1), {id: 't'})).toThrow();
  });

  it('pairs an even count with no byes', () => {
    expect(start(4).rounds).toEqual([
      {
        matches: [
          {a: 'o1', b: 'o2'},
          {a: 'o3', b: 'o4'},
        ],
      },
    ]);
  });

  it('gives one option a bye when the count is odd', () => {
    const [round] = start(5).rounds;
    expect(round?.matches).toHaveLength(3);
    expect(round?.matches.at(-1)).toEqual({a: 'o5', b: null, winner: 'o5'});
  });

  it('shuffles the options', () => {
    const reverse = () => 0;
    const t = createTournament(options(4), {id: 't', random: reverse});
    const ids = t.rounds[0]?.matches.flatMap((m) => [m.a, m.b]);
    expect(ids).not.toEqual(['o1', 'o2', 'o3', 'o4']);
    expect([...(ids as string[])].sort()).toEqual(['o1', 'o2', 'o3', 'o4']);
  });
});

describe('playing a bracket', () => {
  it('shows the first unplayed match', () => {
    const t = start(4);
    expect(currentMatch(t)).toEqual({a: options(4)[0], b: options(4)[1]});

    const next = pickWinner(t, 'o2');
    expect(currentMatch(next)).toEqual({a: options(4)[2], b: options(4)[3]});
  });

  it('advances winners to the next round', () => {
    let t = start(4);
    t = pickWinner(t, 'o2');
    t = pickWinner(t, 'o3');

    expect(t.rounds).toHaveLength(2);
    expect(t.rounds[1]).toEqual({matches: [{a: 'o2', b: 'o3'}]});
  });

  it('ignores a pick that is not in the current match', () => {
    const t = start(4);
    expect(pickWinner(t, 'o3')).toBe(t);
    expect(pickWinner(t, 'nope')).toBe(t);
  });

  it('returns the winner, runner-up and full history at the end', () => {
    let t = start(4);
    t = pickWinner(t, 'o1');
    t = pickWinner(t, 'o4');

    expect(isFinished(t)).toBe(false);
    expect(tournamentWinner(t)).toBeUndefined();

    t = pickWinner(t, 'o4');

    expect(isFinished(t)).toBe(true);
    expect(currentMatch(t)).toBeUndefined();
    expect(tournamentWinner(t)?.id).toBe('o4');
    expect(tournamentRunnerUp(t)?.id).toBe('o1');
    expect(t.rounds.map((r) => r.matches.map((m) => m.winner))).toEqual([['o1', 'o4'], ['o4']]);
  });

  it('settles a head-to-head between two options in one match', () => {
    const t = pickWinner(start(2), 'o2');
    expect(tournamentWinner(t)?.id).toBe('o2');
    expect(tournamentRunnerUp(t)?.id).toBe('o1');
  });

  it.each([2, 3, 5, 6, 7, 8, 9, 13, 16])('finishes with %i options in N - 1 matches', (count) => {
    const t = playOut(start(count));
    const progress = tournamentProgress(t);

    expect(isFinished(t)).toBe(true);
    expect(progress.played).toBe(count - 1);
    expect(progress.total).toBe(count - 1);
  });

  it('can be won by any option, including one that had a bye', () => {
    for (const target of options(5).map((o) => o.id)) {
      const t = playOut(start(5), (a, b) => (b === target ? b : a));
      expect(tournamentWinner(t)?.id).toBe(target);
    }
  });

  it('does not give the same option a bye twice in a row when it can avoid it', () => {
    // 5 options: round 1 has a bye, round 2 has three players, so another bye.
    const t = playOut(start(5));
    const byes = t.rounds.flatMap((r) => r.matches.filter((m) => m.b === null).map((m) => m.a));

    expect(byes).toHaveLength(2);
    expect(new Set(byes).size).toBe(2);
  });
});

describe('flipCoin', () => {
  it('picks the top option on heads and marks the match as a coin flip', () => {
    const {tournament: t, winner} = flipCoin(start(2), () => 0.1);
    expect(winner?.id).toBe('o1');
    expect(tournamentWinner(t)?.id).toBe('o1');
    expect(t.rounds[0]?.matches[0]?.method).toBe('coin');
  });

  it('picks the bottom option on tails', () => {
    expect(tournamentWinner(flipCoin(start(2), () => 0.9).tournament)?.id).toBe('o2');
  });

  it('does nothing once the bracket is finished', () => {
    const t = playOut(start(3));
    expect(flipCoin(t)).toEqual({tournament: t});
  });
});

describe('tournamentProgress', () => {
  it('counts played matches but not byes', () => {
    let t = start(5);
    expect(tournamentProgress(t)).toEqual({played: 0, total: 4, round: 1});

    t = pickWinner(t, 'o1');
    t = pickWinner(t, 'o3');
    expect(tournamentProgress(t)).toEqual({played: 2, total: 4, round: 2});
  });
});

describe('restoreTournament', () => {
  it('round-trips through JSON', () => {
    const t = pickWinner(start(5), 'o2');
    expect(restoreTournament(JSON.parse(JSON.stringify(t)))).toEqual(t);
  });

  it('rejects invalid data', () => {
    expect(restoreTournament(null)).toBeNull();
    expect(restoreTournament({id: 't', options: options(1), rounds: []})).toBeNull();
    expect(restoreTournament({...start(2), options: [options(2)[0], options(2)[0]]})).toBeNull();
  });
});

describe('restoreOptions', () => {
  it('accepts a valid list and rejects anything else', () => {
    expect(restoreOptions(options(2))).toEqual(options(2));
    expect(restoreOptions([{id: 'x', label: ''}])).toBeNull();
    expect(restoreOptions('nope')).toBeNull();
  });
});

describe('optionFromCard', () => {
  const card = {id: 'c1', category: 'remix', prompt: 'Combine two hobbies'} as const;

  it('uses the idea as the label', () => {
    expect(optionFromCard({id: 'x', card, idea: '  Pottery podcast '})).toEqual({
      id: 'x',
      label: 'Pottery podcast',
      card,
    });
  });

  it('falls back to the prompt when no idea was written', () => {
    expect(optionFromCard({id: 'x', card, idea: '  '}).label).toBe('Combine two hobbies');
  });
});

describe('optionsFromHand', () => {
  const card = {id: 'c1', category: 'remix', prompt: 'Combine two hobbies'} as const;
  const keptAt = '2026-12-22T12:00:00.000Z';

  it('gives each kept card its own id, even when a prompt was kept twice', () => {
    const kept = optionsFromHand([
      {card, idea: 'Pottery podcast', keptAt},
      {card, idea: '', keptAt},
    ]);

    expect(kept.map((option) => option.label)).toEqual(['Pottery podcast', 'Combine two hobbies']);
    expect(kept.map((option) => handIndexFromOptionId(option.id))).toEqual([0, 1]);
  });

  it('finds no hand position for an option typed in by hand', () => {
    expect(handIndexFromOptionId('manual:abc')).toBeUndefined();
  });
});
