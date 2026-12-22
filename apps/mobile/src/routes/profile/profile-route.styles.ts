import {StyleSheet} from 'react-native';
import {emptyCard} from '@/styles/surfaces';
import {type, colors, spacing} from '@/theme';
import {emptyText, screenTitle} from '@/styles/text';
import {screen, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  content: screenContent,
  title: screenTitle,
  sectionTitle: {...type.heading, color: colors.ink, marginTop: spacing.sm},
  empty: {...emptyCard, gap: spacing.lg},
  emptyText,
  row: {flexDirection: 'row'},
});
