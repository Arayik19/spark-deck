import {StyleSheet} from 'react-native';
import {type, radii, colors, borders, shadows} from '@/theme';

const BADGE = 64;

export const styles = StyleSheet.create({
  matchup: {flex: 1, gap: BADGE / 2, justifyContent: 'center'},
  slot: {flex: 1, maxHeight: 280},
  pressed: {transform: [{scale: 0.97}]},
  // The ink shadow vanishes on the ink arena, so cards get a white one.
  card: {flex: 1, boxShadow: `6px 6px 0 ${colors.white}`},
  badge: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    width: BADGE,
    height: BADGE,
    marginTop: -BADGE / 2,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blue,
    borderWidth: borders.width,
    borderColor: colors.white,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  badgeText: {...type.heading, color: colors.white},
});
