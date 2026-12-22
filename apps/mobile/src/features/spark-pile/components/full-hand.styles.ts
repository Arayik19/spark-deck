import {StyleSheet} from 'react-native';
import {confirmQuestion} from '@/styles/text';
import {cardSurface} from '@/styles/surfaces';
import {type, colors, spacing, borders} from '@/theme';
import {fill, confirmRow, textLinkArea} from '@/styles/layout';

export const styles = StyleSheet.create({
  flex: fill,
  content: {flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md},
  title: {...type.title, color: colors.ink},
  body: {...type.body, color: colors.muted},
  list: {...cardSurface, marginTop: spacing.sm, paddingHorizontal: spacing.lg},
  item: {paddingVertical: spacing.md},
  divider: {borderTopWidth: borders.width, borderColor: borders.color},
  itemText: {...type.bodyStrong, color: colors.ink},
  footer: {gap: spacing.md, padding: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm},
  row: {flexDirection: 'row'},
  link: {...textLinkArea, paddingHorizontal: spacing.sm},
  newHand: {alignSelf: 'center'},
  confirm: confirmRow,
  question: confirmQuestion,
  yes: {color: colors.ink},
  linkText: {
    ...type.bodyStrong,
    textAlign: 'center',
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
