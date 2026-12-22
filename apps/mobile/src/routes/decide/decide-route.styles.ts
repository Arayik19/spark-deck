import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {screenHeader, textLinkArea} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.ink},
  header: screenHeader,
  back: {...textLinkArea, minWidth: 48},
  backText: {...type.bodyStrong, color: colors.white},
  title: {...type.heading, color: colors.white},
  arena: {flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.lg},
  prompt: {...type.body, color: colors.white, opacity: 0.8, textAlign: 'center'},
  note: {...type.caption, color: colors.orange, textAlign: 'center'},
  footer: {flexDirection: 'row'},
  empty: {flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xl},
  emptyText: {...type.heading, color: colors.white, textAlign: 'center'},
});
