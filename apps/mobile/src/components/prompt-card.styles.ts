import {StyleSheet} from 'react-native';
import {type, radii, colors, spacing} from '@/theme';
import {pill, pillText, cardSurface} from '@/styles/surfaces';

// Prompts are capped at 80 characters (CARD_PROMPT_MAX). Longer prompts get a
// smaller size so they fit in five lines on a 320pt-wide phone. On iOS and
// Android `adjustsFontSizeToFit` shrinks the text further instead of clipping
// it when large accessibility font sizes need more room.
export const promptSize = (prompt: string) => {
  if (prompt.length <= 40) return {fontSize: 28, lineHeight: 34};

  if (prompt.length <= 60) return {fontSize: 24, lineHeight: 30};

  return {fontSize: 21, lineHeight: 27};
};

export const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    borderRadius: radii.cardLarge,
    aspectRatio: 0.72,
    width: '100%',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  pill: {...pill, backgroundColor: colors.white},
  pillText,
  counter: {...type.caption},
  prompt: {...type.title, flex: 1},
  hint: {...type.body},
});
