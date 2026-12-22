import {StyleSheet} from 'react-native';
import {radii, spacing, borders} from '@/theme';
import {emptyText, quietLinkText} from '@/styles/text';
import {cardGrid, textLinkArea, cardGridCell} from '@/styles/layout';

export const styles = StyleSheet.create({
  grid: cardGrid,
  // Two columns: each cell takes half the row minus half the gap.
  cell: {...cardGridCell, gap: spacing.sm},
  remove: {...textLinkArea, alignSelf: 'center', paddingHorizontal: spacing.md},
  removeText: quietLinkText,
  empty: {
    borderWidth: borders.width,
    borderColor: borders.color,
    borderStyle: 'dashed',
    borderRadius: radii.card,
    padding: spacing.xl,
  },
  emptyText,
});
