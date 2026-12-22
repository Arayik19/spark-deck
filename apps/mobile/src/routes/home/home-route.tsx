import {router} from 'expo-router';
import {starterDeck} from '@spark-deck/shared';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {EntryCard} from '@/features/home';
import {useDecks} from '@/hooks/use-decks';
import {DeckCard} from '@/components/deck-card';
import {ActionButton} from '@/components/action-button';
import {type, colors, spacing, cardSurface, touchTarget} from '@/theme';

/** How many of the newest AI decks Home shows before "See all". */
const DECKS_SHOWN = 3;

// Home (#5). "Spark an idea" opens the Spark screen (#10); "Make a choice"
// opens the Hand (#13), where options can be typed in by hand.
export const HomeRoute = () => {
  const {decks, play} = useDecks();
  const aiDecks = decks.filter(({isRemovable}) => isRemovable);

  const handlePlay = (id: string) => {
    play(id);
    router.push('/spark');
  };

  // The entry card always plays the starter deck; AI decks are listed below.
  const handleSpark = () => handlePlay(starterDeck.id);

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

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your decks</Text>

          {aiDecks.length > 0 ? (
            <Pressable
              style={styles.seeAll}
              accessibilityRole="button"
              onPress={() => router.navigate('/decks')}
            >
              <Text style={styles.seeAllText}>See all</Text>
            </Pressable>
          ) : null}
        </View>

        {aiDecks.length > 0 ? (
          aiDecks
            .slice(0, DECKS_SHOWN)
            .map(({deck, isActive, keptCount}) => (
              <DeckCard
                key={deck.id}
                title={deck.title}
                isActive={isActive}
                keptCount={keptCount}
                cardCount={deck.cards.length}
                onPress={() => handlePlay(deck.id)}
              />
            ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Decks you make with AI will show up here.</Text>
          </View>
        )}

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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget,
    marginTop: spacing.sm,
  },
  sectionTitle: {...type.heading, color: colors.ink},
  seeAll: {minHeight: touchTarget, justifyContent: 'center'},
  seeAllText: {...type.bodyStrong, color: colors.blue, textDecorationLine: 'underline'},
  empty: {...cardSurface, boxShadow: 'none', borderStyle: 'dashed', padding: spacing.xl},
  row: {flexDirection: 'row'},
  emptyText: {...type.body, color: colors.muted, textAlign: 'center'},
});
