import {StyleSheet} from 'react-native';
import {spacing} from '@/theme';
import {pillText, countBadge} from '@/styles/surfaces';
import {subtitle, emptyText, headerTitle, headerBackText} from '@/styles/text';
import {screen, screenHeader, textLinkArea, screenFooter, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  header: screenHeader,
  back: textLinkArea,
  backText: headerBackText,
  title: headerTitle,
  count: countBadge,
  countText: pillText,
  content: {...screenContent, gap: spacing.xl},
  subtitle,
  emptyText,
  footer: {...screenFooter, flexDirection: 'row'},
});
