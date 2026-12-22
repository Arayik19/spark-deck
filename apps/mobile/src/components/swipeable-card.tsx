import type {Ref, ReactNode} from 'react';

import {useImperativeHandle} from 'react';
import {scheduleOnRN} from 'react-native-worklets';
import {StyleSheet, useWindowDimensions} from 'react-native';
import {usePanGesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  withSpring,
  withTiming,
  interpolate,
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

export type SwipeDirection = 'left' | 'right';

export type SwipeableCardHandle = {
  /** Flies the card off in `direction`, then calls `onSwipe`, like a real swipe. */
  swipe: (direction: SwipeDirection) => void;
};

type SwipeableCardProps = {
  ref?: Ref<SwipeableCardHandle>;
  onSwipe: (direction: SwipeDirection) => void;
  children: ReactNode;
};

// A swipe counts once the card is dragged past this share of the screen
// width, or flicked faster than FLICK_VELOCITY (points per second).
const THRESHOLD_RATIO = 0.3;
// Wide windows (tablets, desktop web) would otherwise need a very long drag.
const MAX_SWIPE_WIDTH = 480;
const FLICK_VELOCITY = 800;
const MAX_ROTATION_DEG = 12;
const FLY_OFF_MS = 220;

/**
 * Makes its child draggable: it follows the finger and tilts, flies off
 * when released past the threshold, and springs back otherwise.
 *
 * RN note: the drag runs on the UI thread as a Reanimated worklet, so it
 * stays smooth while JS is busy. Calls back into React go through
 * `scheduleOnRN`.
 */
export const SwipeableCard = ({ref, onSwipe, children}: SwipeableCardProps) => {
  const {width: windowWidth} = useWindowDimensions();
  const width = Math.min(windowWidth, MAX_SWIPE_WIDTH);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  // Guards against a second swipe (say, a double tap on Keep) while the card
  // is already flying off.
  const isLeaving = useSharedValue(false);
  const offScreen = width * 1.5;

  const flyOff = (direction: SwipeDirection) => {
    'worklet';
    if (isLeaving.get()) return;

    isLeaving.set(true);
    translateX.set(
      withTiming(
        direction === 'right' ? offScreen : -offScreen,
        {duration: FLY_OFF_MS},
        (finished) => {
          if (finished) scheduleOnRN(onSwipe, direction);
        },
      ),
    );
  };

  useImperativeHandle(ref, () => ({swipe: (direction) => flyOff(direction)}));

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onUpdate: (event) => {
      translateX.set(event.translationX);
      translateY.set(event.translationY * 0.2);
    },
    onDeactivate: (event) => {
      const passed =
        Math.abs(event.translationX) > width * THRESHOLD_RATIO ||
        Math.abs(event.velocityX) > FLICK_VELOCITY;

      translateY.set(withSpring(0));

      if (passed && !event.canceled) {
        // A fast flick wins over where the card happens to be.
        const towards =
          Math.abs(event.velocityX) > FLICK_VELOCITY ? event.velocityX : event.translationX;

        flyOff(towards > 0 ? 'right' : 'left');

        return;
      }

      translateX.set(withSpring(0));
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: translateX.get()},
      {translateY: translateY.get()},
      {
        rotate: `${interpolate(translateX.get(), [-width, 0, width], [-MAX_ROTATION_DEG, 0, MAX_ROTATION_DEG])}deg`,
      },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.fill, animatedStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  fill: {...StyleSheet.absoluteFill},
});
