import {StyleSheet} from 'react-native';
import {emptyCard} from '@/styles/surfaces';
import {type, colors, spacing, touchTarget} from '@/theme';
import {subtitle, emptyText, screenTitle} from '@/styles/text';
import {screen, textLinkArea, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  content: screenContent,
  title: screenTitle,
  subtitle: {...subtitle, marginTop: -spacing.sm},
  entries: {gap: spacing.xl, marginTop: spacing.sm},
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget,
    marginTop: spacing.sm,
  },
  sectionTitle: {...type.heading, color: colors.ink},
  seeAll: textLinkArea,
  seeAllText: {...type.bodyStrong, color: colors.blue, textDecorationLine: 'underline'},
  empty: emptyCard,
  row: {flexDirection: 'row'},
  emptyText,
});
