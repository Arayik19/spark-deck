import {StyleSheet} from 'react-native';
import {spacing} from '@/theme';
import {pillText, countBadge} from '@/styles/surfaces';
import {subtitle, headerTitle, headerBackText} from '@/styles/text';
import {
  fill,
  screen,
  screenHeader,
  textLinkArea,
  screenFooter,
  screenContent,
} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  flex: fill,
  header: screenHeader,
  back: textLinkArea,
  backText: headerBackText,
  title: headerTitle,
  count: countBadge,
  countText: pillText,
  content: {...screenContent, gap: spacing.xl},
  subtitle,
  footer: {...screenFooter, gap: spacing.md},
});
