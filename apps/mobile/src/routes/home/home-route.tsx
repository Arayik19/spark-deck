import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, ScrollView, StyleSheet} from 'react-native';
import {EntryCard} from '@/features/home';
import {type, colors, spacing, cardSurface} from '@/theme';

// Home (#5). "Spark an idea" opens the Spark screen (#10); "Make a choice"
// opens the Hand (#13), where options can be typed in by hand.
export function HomeRoute() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Spark Deck</Text>
        <Text style={styles.subtitle}>Spark an idea, then pick a winner.</Text>

        <View style={styles.entries}>
          <EntryCard
            label="Diverge"
            title="Spark an idea"
            description="Draw prompt cards and keep the ones that click."
            color={colors.blue}
            onPress={() => router.push('/spark')}
          />
          <EntryCard
            label="Converge"
            title="Make a choice"
            description="Play your options head-to-head until one is left."
            color={colors.orange}
            onPress={() => router.push('/hand')}
          />
        </View>

        <Text style={styles.sectionTitle}>Your decks</Text>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Decks you save will show up here.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  content: {padding: spacing.xl, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  subtitle: {...type.body, color: colors.muted, marginTop: -spacing.sm},
  entries: {gap: spacing.xl, marginTop: spacing.sm},
  sectionTitle: {...type.heading, color: colors.ink, marginTop: spacing.lg},
  empty: {...cardSurface, boxShadow: 'none', borderStyle: 'dashed', padding: spacing.xl},
  emptyText: {...type.body, color: colors.muted, textAlign: 'center'},
});
