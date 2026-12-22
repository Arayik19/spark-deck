import {StyleSheet} from 'react-native';
import {colors, spacing} from '@/theme';
import {confirmRow, textLinkArea} from '@/styles/layout';
import {quietLinkText, confirmQuestion} from '@/styles/text';

export const styles = StyleSheet.create({
  action: {...textLinkArea, paddingHorizontal: spacing.sm},
  start: {alignSelf: 'center'},
  actionText: quietLinkText,
  yes: {color: colors.ink},
  confirm: confirmRow,
  question: confirmQuestion,
});
