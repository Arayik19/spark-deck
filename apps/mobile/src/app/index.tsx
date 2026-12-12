import { CardSchema, type Card } from '@spark-deck/shared';
import { StyleSheet, Text, View } from 'react-native';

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
    padding: 24,
    backgroundColor: '#EEF0F4',
  },
  card: {
    width: '100%',
    gap: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#15171C',
    borderRadius: 24,
    backgroundColor: '#2F5BFF',
    boxShadow: '6px 6px 0 #15171C',
  },
  category: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  prompt: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 36,
  },
  hint: {
    color: '#FFFFFF',
    fontSize: 15,
  },
});
