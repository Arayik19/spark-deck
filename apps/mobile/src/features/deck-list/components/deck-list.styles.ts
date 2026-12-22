import {StyleSheet} from 'react-native';
import {colors, spacing} from '@/theme';
import {confirmRow, textLinkArea} from '@/styles/layout';
import {quietLinkText, confirmQuestion} from '@/styles/text';

export const styles = StyleSheet.create({
  list: {gap: spacing.lg},
  item: {gap: spacing.sm},
  action: {...textLinkArea, alignSelf: 'flex-end', paddingHorizontal: spacing.sm},
  actionText: quietLinkText,
  yes: {color: colors.ink},
  confirm: confirmRow,
  question: confirmQuestion,
});
