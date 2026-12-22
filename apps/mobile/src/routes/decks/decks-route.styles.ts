import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {subtitle, screenTitle} from '@/styles/text';
import {screen, screenContent} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  content: screenContent,
  title: screenTitle,
  subtitle: {...subtitle, marginTop: -spacing.sm},
  sectionTitle: {...type.heading, color: colors.ink, marginTop: spacing.sm},
  row: {flexDirection: 'row', marginBottom: spacing.sm},
});
