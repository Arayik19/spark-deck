import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {pill, pillText} from '@/styles/surfaces';
import {screenTitle, headerBackText} from '@/styles/text';
import {screen, textLinkArea, screenFooter, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  back: {
    ...textLinkArea,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    marginHorizontal: spacing.xl,
  },
  backText: headerBackText,
  content: screenContent,
  pill: {...pill, alignSelf: 'flex-start', backgroundColor: colors.orange},
  pillText,
  title: screenTitle,
  card: {minHeight: 220, marginVertical: spacing.sm},
  runnerUp: {...type.caption, color: colors.muted},
  footer: {...screenFooter, gap: spacing.lg, flexDirection: 'row'},
  row: {flexDirection: 'row'},
  empty: {justifyContent: 'center', padding: spacing.xl, gap: spacing.xl},
  emptyText: {...type.heading, color: colors.ink, textAlign: 'center'},
});
