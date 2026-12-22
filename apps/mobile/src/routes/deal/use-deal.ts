import type {DealState} from '@spark-deck/shared';

import {useState, useEffect, useReducer} from 'react';
import {endDeal, dealReducer, initialDealState, requestFromDraft} from '@spark-deck/shared';
import {streamDeck} from '@/utils/deck-api';
import {USES_SAMPLE_DECKS} from '@/constants/demo';
import {aiDecksStore} from '@/utils/ai-decks-store';
import {deckDraftStore} from '@/utils/deck-draft-store';
import {streamDemoDeck} from '@/utils/demo-deck-stream';
import {activeDeckIdStore} from '@/utils/active-deck-store';

type Action = Parameters<typeof dealReducer>[1] | {type: 'end'} | {type: 'reset'};

const reducer = (state: DealState, action: Action): DealState => {
  if (action.type === 'reset') return initialDealState;

  if (action.type === 'end') return endDeal(state);

  return dealReducer(state, action);
};

/**
 * Streams a deck for the saved create-deck draft. The finished deck is
 * saved with the other AI decks; a failed one is never saved.
 */
export const useDeal = () => {
  const [state, dispatch] = useReducer(reducer, initialDealState);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = requestFromDraft(deckDraftStore.get());

    if (!request) {
      dispatch({type: 'error', message: 'Tell us what you are stuck on first.'});

      return;
    }

    const controller = new AbortController();

    const deal = USES_SAMPLE_DECKS ? streamDemoDeck : streamDeck;

    deal(request, dispatch, controller.signal)
      .catch(() => {
        if (!controller.signal.aborted) {
          dispatch({type: 'error', message: 'Could not reach the dealer. Check your connection.'});
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) dispatch({type: 'end'});
      });

    return () => controller.abort();
  }, [attempt]);

  const deck = state.status === 'done' ? state.deck : null;

  useEffect(() => {
    if (deck) aiDecksStore.set((current) => [deck, ...current.filter(({id}) => id !== deck.id)]);
  }, [deck]);

  const retry = () => {
    dispatch({type: 'reset'});
    setAttempt((count) => count + 1);
  };

  /** Makes the dealt deck the one Spark plays. Returns false until it is done. */
  const play = () => {
    if (!deck) return false;

    activeDeckIdStore.set(deck.id);

    return true;
  };

  return {state, retry, play};
};
