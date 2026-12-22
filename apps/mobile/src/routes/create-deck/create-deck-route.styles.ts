import {StyleSheet} from 'react-native';
import {spacing, touchTarget} from '@/theme';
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
  back: {...textLinkArea, minWidth: touchTarget},
  backText: headerBackText,
  title: headerTitle,
  content: {...screenContent, gap: spacing.xl},
  subtitle,
  footer: {...screenFooter, flexDirection: 'row'},
});
