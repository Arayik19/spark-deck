import type {Card} from '@spark-deck/shared';

import {optionFromCard} from '@spark-deck/shared';
import Animated, {Keyframe, ReduceMotion} from 'react-native-reanimated';
import {OptionCard} from '@/components/option-card';

type DealtCardProps = {
  card: Card;
  tilt: number;
};

const dealIn = new Keyframe({
  0: {opacity: 0, transform: [{translateY: -240}, {translateX: 80}, {rotate: '18deg'}]},
  100: {opacity: 1, transform: [{translateY: 0}, {translateX: 0}, {rotate: '0deg'}]},
})
  .duration(380)
  .reduceMotion(ReduceMotion.System);

/**
 * Flies in from above the table, spinning a little, and lands at its tilt.
 * Reanimated runs the entering animation on the UI thread, so cards keep
 * landing smoothly while JS parses the next streamed line.
 */
export function DealtCard({card, tilt}: DealtCardProps) {
  return (
    <Animated.View entering={dealIn}>
      <OptionCard tilt={tilt} option={optionFromCard({id: card.id, card})} />
    </Animated.View>
  );
}
