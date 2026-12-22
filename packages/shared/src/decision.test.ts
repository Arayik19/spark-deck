import type {Decision} from './decision';
import type {Option} from './tournament';

import {it, expect, describe} from 'vitest';
import {pickWinner, createTournament} from './tournament';
import {
  setGutCheck,
  gutCheckCounts,
  recordDecision,
  DECISION_HISTORY_MAX,
  tournamentFromDecision,
  decisionFromTournament,
  restoreDecisionHistory,
} from './decision';

const options: Option[] = [
  {id: 'a', label: 'Option A'},
  {id: 'b', label: 'Option B'},
  {id: 'c', label: 'Option C'},
];

const keepOrder = () => 0.999999;
const now = new Date('2026-12-16T12:00:00.000Z');

const finished = (id = 't1') => {
  let t = createTournament(options, {id, random: keepOrder});
  t = pickWinner(t, 'b'); // a vs b, c has a bye
  return pickWinner(t, 'c'); // b vs c
};

describe('decisionFromTournament', () => {
  it('captures the winner, runner-up and full history', () => {
    const t = finished();
    expect(decisionFromTournament(t, now)).toEqual({
      id: 't1',
      decidedAt: '2026-12-16T12:00:00.000Z',
      winner: options[2],
      runnerUp: options[1],
      options,
      rounds: t.rounds,
    });
  });

  it('returns undefined while the bracket is still being played', () => {
    expect(decisionFromTournament(createTournament(options, {id: 't'}))).toBeUndefined();
  });
});

describe('decision history', () => {
  const decision = (id: string) => decisionFromTournament(finished(id), now) as Decision;

  it('adds new decisions to the front', () => {
    const history = recordDecision(recordDecision([], decision('one')), decision('two'));
    expect(history.map((d) => d.id)).toEqual(['two', 'one']);
  });

  it('does not save the same decision twice or drop its gut check', () => {
    const history = setGutCheck(recordDecision([], decision('one')), 'one', 'unsure');
    const again = recordDecision(history, decision('one'));

    expect(again).toHaveLength(1);
    expect(again[0]?.gutCheck).toBe('unsure');
  });

  it('keeps at most the newest DECISION_HISTORY_MAX decisions', () => {
    let history: Decision[] = [];
    for (let i = 0; i <= DECISION_HISTORY_MAX; i++)
      history = recordDecision(history, decision(`d${i}`));

    expect(history).toHaveLength(DECISION_HISTORY_MAX);
    expect(history[0]?.id).toBe(`d${DECISION_HISTORY_MAX}`);
    expect(history.some((d) => d.id === 'd0')).toBe(false);
  });

  it('sets the gut check on one decision only', () => {
    const history = [decision('one'), decision('two')];
    const next = setGutCheck(history, 'two', 'letDown');

    expect(next.map((d) => d.gutCheck)).toEqual([undefined, 'letDown']);
  });

  it('counts each gut check and skips unanswered decisions', () => {
    let history = ['one', 'two', 'three', 'four'].map(decision);
    history = setGutCheck(history, 'one', 'relieved');
    history = setGutCheck(history, 'two', 'relieved');
    history = setGutCheck(history, 'three', 'letDown');

    expect(gutCheckCounts(history)).toEqual({relieved: 2, unsure: 0, letDown: 1});
    expect(gutCheckCounts([])).toEqual({relieved: 0, unsure: 0, letDown: 0});
  });

  it('turns a decision back into its finished bracket', () => {
    expect(tournamentFromDecision(decision('one'))).toEqual(finished('one'));
  });

  it('restores saved history and drops broken entries', () => {
    const saved = JSON.parse(JSON.stringify([decision('one'), {id: 'broken'}]));

    expect(restoreDecisionHistory(saved)).toEqual([decision('one')]);
    expect(restoreDecisionHistory('nope')).toBeNull();
  });
});
