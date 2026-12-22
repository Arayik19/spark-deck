import type {DealtCardProps} from './dealt-card.types';

import {optionFromCard} from '@spark-deck/shared';
import Animated, {useReducedMotion} from 'react-native-reanimated';
import {OptionCard} from '@/components/option-card';
import {dealAnimation} from './dealt-card.web.styles';

/**
 * Web version of `dealt-card.tsx`, with the same motion as a CSS animation.
 * On web, Reanimated turns a view with a custom `entering` Keyframe into
 * `position: absolute` shortly after it lands, so dealt cards ended up on
 * top of each other.
 */
export const DealtCard = ({card, tilt}: DealtCardProps) => {
  const isMotionReduced = useReducedMotion();

  return (
    <Animated.View style={isMotionReduced ? undefined : dealAnimation}>
      <OptionCard tilt={tilt} option={optionFromCard({id: card.id, card})} />
    </Animated.View>
  );
};
