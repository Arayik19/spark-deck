import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {headerTitle, headerBackText} from '@/styles/text';
import {pillText, countBadge, cardSurface} from '@/styles/surfaces';
import {screen, screenHeader, textLinkArea, screenFooter, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  header: {...screenHeader, gap: spacing.md},
  back: textLinkArea,
  backText: headerBackText,
  title: {...headerTitle, flexShrink: 1},
  count: countBadge,
  countText: pillText,
  content: {...screenContent, gap: spacing.xl},
  error: {...cardSurface, boxShadow: 'none', padding: spacing.lg},
  errorText: {...type.bodyStrong, color: colors.ink},
  footer: {...screenFooter, flexDirection: 'row'},
});
