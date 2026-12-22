import {StyleSheet} from 'react-native';
import {fill} from '@/styles/layout';
import {textField} from '@/styles/controls';
import {cardSurface} from '@/styles/surfaces';
import {type, radii, colors, spacing} from '@/theme';

export const styles = StyleSheet.create({
  flex: fill,
  stage: {flex: 1, padding: spacing.xl, justifyContent: 'center'},
  stageCompact: {paddingTop: spacing.sm, paddingBottom: spacing.md},
  // The pile is sized by the available height so the card never pushes the
  // input and buttons off small screens.
  pile: {height: '100%', maxWidth: '100%', aspectRatio: 0.72, alignSelf: 'center'},
  pileCompact: {width: '100%', aspectRatio: undefined},
  backCard: {...cardSurface, ...StyleSheet.absoluteFill, borderRadius: radii.cardLarge},
  backCardFar: {backgroundColor: colors.orange, transform: [{rotate: '5deg'}]},
  backCardNear: {backgroundColor: colors.blue, transform: [{rotate: '-3deg'}]},
  topCard: {height: '100%'},
  topCardCompact: {padding: spacing.lg, gap: spacing.sm},
  controls: {gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg},
  controlsCompact: {gap: spacing.sm},
  field: {gap: spacing.xs},
  fieldLabel: {...type.bodyStrong, color: colors.ink},
  fieldHelp: {...type.caption, color: colors.muted},
  input: {...textField, marginTop: spacing.xs},
  buttons: {flexDirection: 'row', gap: spacing.lg},
});
