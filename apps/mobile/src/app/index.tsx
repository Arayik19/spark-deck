import { CardSchema, type Card } from '@spark-deck/shared';
import { StyleSheet, Text, View } from 'react-native';

import { cardSurface, colors, spacing, type } from '@/theme';

// Placeholder until the real Home screen (#5). Parsing through the shared
// schema proves the workspace package resolves in Metro and in TypeScript.
const sampleCard: Card = CardSchema.parse({
  id: 'welcome',
  category: 'constraint',
  prompt: 'Make it work without a screen.',
  hint: 'Sound, paper, touch — what is left?',
});

export default function Index() {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.category}>{sampleCard.category}</Text>
        <Text style={styles.prompt}>{sampleCard.prompt}</Text>
        {sampleCard.hint ? <Text style={styles.hint}>{sampleCard.hint}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.paper,
  },
  card: {
    ...cardSurface,
    width: '100%',
    gap: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.blue,
  },
  category: { ...type.label, color: colors.white },
  prompt: { ...type.title, color: colors.white },
  hint: { ...type.body, color: colors.white },
});
