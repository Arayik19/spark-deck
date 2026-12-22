import {router} from 'expo-router';
import {Text, View, ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '@/theme';
import {useDecks} from '@/hooks/use-decks';
import {styles} from './decks-route.styles';
import {DeckList} from '@/features/deck-list';
import {PastHandList} from '@/features/past-hands';
import {pastHandsStore} from '@/utils/past-hands-store';
import {useStoredValue} from '@/hooks/use-stored-value';
import {ActionButton} from '@/components/action-button';

/** Decks tab (#56): every deck on the device, then the hands put away (#66). */
export const DecksRoute = () => {
  const {decks, play, remove} = useDecks();
  const pastHands = useStoredValue(pastHandsStore);

  const handlePlay = (id: string) => {
    play(id);
    router.push('/spark');
  };

  const handleOpenHand = (id: string) => router.push({pathname: '/past-hand', params: {id}});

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

        {pastHands.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>Past hands</Text>

            <PastHandList hands={pastHands} onOpen={handleOpenHand} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};
