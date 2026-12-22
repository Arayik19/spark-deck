import {useState} from 'react';
import {router} from 'expo-router';
import * as Haptics from 'expo-haptics';
import {Text, View, Pressable} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '@/theme';
import {goBack} from '@/utils/go-back';
import {useDecide} from './use-decide';
import {styles} from './decide-route.styles';
import {ActionButton} from '@/components/action-button';
import {Matchup, RoundProgress} from '@/features/decide-arena';

const tap = () => {
  if (process.env.EXPO_OS !== 'web') void Haptics.selectionAsync();
};

export const DecideRoute = () => {
  const {match, progress, finished, pick, flip} = useDecide();
  const [coinNote, setCoinNote] = useState<string>();

  const handlePick = (id: string) => {
    tap();
    setCoinNote(undefined);

    if (pick(id)) router.replace('/result');
  };

  const handleFlip = () => {
    tap();

    const {winner, finished: done} = flip();

    if (done) {
      router.replace('/result');
    } else if (winner) {
      setCoinNote(`The coin picked "${winner.label}".`);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          hitSlop={8}
          style={styles.back}
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={goBack}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Decide</Text>

        <View style={styles.back} />
      </View>

      {match && progress ? (
        <View style={styles.arena}>
          <RoundProgress round={progress.round} total={progress.total} played={progress.played} />

          <Text style={styles.prompt}>Tap the one you’d rather do.</Text>

          <Matchup
            key={`${match.a.id}-${match.b.id}`}
            a={match.a}
            b={match.b}
            onPick={handlePick}
          />

          <Text style={styles.note} accessibilityLiveRegion="polite">
            {coinNote ?? ' '}
          </Text>

          <View style={styles.footer}>
            <ActionButton label="Too close: flip a coin" onPress={handleFlip} />
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {finished ? 'This one is decided.' : 'Nothing to decide yet.'}
          </Text>

          <View style={styles.footer}>
            {finished ? (
              <ActionButton
                color={colors.orange}
                label="See the result"
                onPress={() => router.replace('/result')}
              />
            ) : (
              <ActionButton label="Back to your hand" onPress={() => router.dismissTo('/hand')} />
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};
