import {router} from 'expo-router';
import {starterDeck} from '@spark-deck/shared';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, ScrollView, StyleSheet} from 'react-native';
import {EntryCard} from '@/features/home';
import {ActionButton} from '@/components/action-button';
import {type, colors, spacing, cardSurface} from '@/theme';
import {activeDeckIdStore} from '@/utils/active-deck-store';

// Home (#5). "Spark an idea" opens the Spark screen (#10); "Make a choice"
// opens the Hand (#13), where options can be typed in by hand.
export const HomeRoute = () => {
  // The entry card always plays the starter deck; AI decks start from the deal screen.
  const handleSpark = () => {
    activeDeckIdStore.set(starterDeck.id);
    router.push('/spark');
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Spark Deck</Text>
        <Text style={styles.subtitle}>Spark an idea, then pick a winner.</Text>

        <View style={styles.entries}>
          <EntryCard
            label="Diverge"
            color={colors.blue}
            title="Spark an idea"
            description="Draw prompt cards and keep the ones that click."
            onPress={handleSpark}
          />
          <EntryCard
            label="Converge"
            color={colors.orange}
            title="Make a choice"
            description="Play your options head-to-head until one is left."
            onPress={() => router.push('/hand')}
          />
        </View>

        <Text style={styles.sectionTitle}>Your decks</Text>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Decks you save will show up here.</Text>
        </View>

        <View style={styles.row}>
          <ActionButton
            color={colors.blue}
            textColor={colors.white}
            label="Make a deck with AI"
            onPress={() => router.push('/create-deck')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  content: {padding: spacing.xl, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  subtitle: {...type.body, color: colors.muted, marginTop: -spacing.sm},
  entries: {gap: spacing.xl, marginTop: spacing.sm},
  sectionTitle: {...type.heading, color: colors.ink, marginTop: spacing.lg},
  empty: {...cardSurface, boxShadow: 'none', borderStyle: 'dashed', padding: spacing.xl},
  row: {flexDirection: 'row'},
  emptyText: {...type.body, color: colors.muted, textAlign: 'center'},
});
