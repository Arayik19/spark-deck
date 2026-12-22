import {StyleSheet} from 'react-native';
import {type, radii, colors, spacing} from '@/theme';

export const styles = StyleSheet.create({
  wrap: {gap: spacing.sm},
  labels: {flexDirection: 'row', justifyContent: 'space-between'},
  round: {...type.label, color: colors.white},
  count: {...type.label, color: colors.white, opacity: 0.7},
  track: {
    height: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: radii.pill,
  },
  fill: {height: '100%', backgroundColor: colors.orange},
});
