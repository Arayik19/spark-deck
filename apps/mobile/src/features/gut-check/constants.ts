import type {GutCheck} from '@spark-deck/shared';

export const GUT_CHECK_LABELS: Record<GutCheck, string> = {
  relieved: 'Relieved',
  unsure: 'Unsure',
  letDown: 'Let down',
};

export const GUT_CHECK_ADVICE: Record<GutCheck, string> = {
  relieved: 'Your gut agrees with the bracket. Start on it while it feels right.',
  unsure: 'Close calls feel like this. Sleep on it, and if it still sits fine tomorrow, go.',
  letDown:
    'Feeling let down means part of you wanted the other one. Play the final again and listen to your gut.',
};
