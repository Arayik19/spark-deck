import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, ScrollView, StyleSheet} from 'react-native';
import {useDecks} from '@/hooks/use-decks';
import {type, colors, spacing} from '@/theme';
import {DeckList} from '@/features/deck-list';
import {ActionButton} from '@/components/action-button';

/** Decks tab (#56): every deck on the device. Tapping one plays it in Spark. */
export const DecksRoute = () => {
  const {decks, play, remove} = useDecks();

  const handlePlay = (id: string) => {
    play(id);
    router.push('/spark');
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Decks</Text>

        <Text style={styles.subtitle}>Tap a deck to draw from it.</Text>

        <View style={styles.row}>
          <ActionButton
            color={colors.blue}
            textColor={colors.white}
            label="Make a deck with AI"
            onPress={() => router.push('/create-deck')}
          />
        </View>

        <DeckList decks={decks} onRemove={remove} onPlay={handlePlay} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  content: {padding: spacing.xl, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  subtitle: {...type.body, color: colors.muted, marginTop: -spacing.sm},
  row: {flexDirection: 'row', marginBottom: spacing.sm},
});
