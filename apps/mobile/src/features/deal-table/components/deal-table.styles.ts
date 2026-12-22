import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {cardGrid, cardGridCell} from '@/styles/layout';

export const styles = StyleSheet.create({
  table: {gap: spacing.xl},
  grid: cardGrid,
  // Two columns: each cell takes half the row minus half the gap.
  cell: cardGridCell,
  dealing: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'center'},
  dealingText: {...type.bodyStrong, color: colors.muted},
});
