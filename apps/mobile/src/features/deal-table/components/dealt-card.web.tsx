import type {DealtCardProps} from './dealt-card.types';

import {optionFromCard} from '@spark-deck/shared';
import Animated, {useReducedMotion} from 'react-native-reanimated';
import {OptionCard} from '@/components/option-card';

const dealIn = {
  from: {opacity: 0, transform: [{translateY: -240}, {translateX: 80}, {rotate: '18deg'}]},
  to: {opacity: 1, transform: [{translateY: 0}, {translateX: 0}, {rotate: '0deg'}]},
};

/**
 * Web version of `dealt-card.tsx`, with the same motion as a CSS animation.
 * On web, Reanimated turns a view with a custom `entering` Keyframe into
 * `position: absolute` shortly after it lands, so dealt cards ended up on
 * top of each other.
 */
export const DealtCard = ({card, tilt}: DealtCardProps) => {
  const isMotionReduced = useReducedMotion();

  return (
    <Animated.View
      style={isMotionReduced ? undefined : {animationName: dealIn, animationDuration: 380}}
    >
      <OptionCard tilt={tilt} option={optionFromCard({id: card.id, card})} />
    </Animated.View>
  );
};
