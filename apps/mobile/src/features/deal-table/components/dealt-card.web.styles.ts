const dealIn = {
  from: {opacity: 0, transform: [{translateY: -240}, {translateX: 80}, {rotate: '18deg'}]},
  to: {opacity: 1, transform: [{translateY: 0}, {translateX: 0}, {rotate: '0deg'}]},
};

// A Reanimated CSS animation, which StyleSheet.create has no types for.
export const dealAnimation = {animationName: dealIn, animationDuration: 380};
