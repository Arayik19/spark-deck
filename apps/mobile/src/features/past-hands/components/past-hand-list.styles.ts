import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {pressedCard} from '@/styles/controls';
import {cardSurface} from '@/styles/surfaces';

export const styles = StyleSheet.create({
  list: {gap: spacing.lg},
  card: {...cardSurface, gap: spacing.sm, padding: spacing.lg},
  pressed: pressedCard,
  header: {flexDirection: 'row', justifyContent: 'space-between'},
  caption: {...type.caption, color: colors.muted},
  ideas: {...type.bodyStrong, color: colors.ink},
});
