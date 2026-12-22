import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {cardSurface} from '@/styles/surfaces';

export const styles = StyleSheet.create({
  wrap: {gap: spacing.xl},
  topicCard: {...cardSurface, padding: spacing.lg, gap: spacing.sm},
  question: {...type.heading, color: colors.ink},
  // On Android a multiline TextInput centers its text vertically unless told otherwise.
  input: {...type.body, minHeight: 88, color: colors.ink, textAlignVertical: 'top', padding: 0},
  counter: {...type.caption, color: colors.muted, alignSelf: 'flex-end'},
});
