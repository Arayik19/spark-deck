import {StyleSheet} from 'react-native';
import {cardSurface} from '@/styles/surfaces';
import {fill, textLinkArea} from '@/styles/layout';
import {type, colors, spacing, borders} from '@/theme';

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
  help: {...type.caption, color: colors.muted, textAlign: 'center'},
  linkText: {
    ...type.bodyStrong,
    textAlign: 'center',
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
