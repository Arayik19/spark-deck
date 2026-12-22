import {useState} from 'react';
import {router} from 'expo-router';
import * as Haptics from 'expo-haptics';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, StyleSheet} from 'react-native';
import {goBack} from '@/utils/go-back';
import {useDecide} from './use-decide';
import {ActionButton} from '@/components/action-button';
import {type, colors, spacing, touchTarget} from '@/theme';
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

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.ink},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  back: {minWidth: 48, minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.white},
  title: {...type.heading, color: colors.white},
  arena: {flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.lg},
  prompt: {...type.body, color: colors.white, opacity: 0.8, textAlign: 'center'},
  note: {...type.caption, color: colors.orange, textAlign: 'center'},
  footer: {flexDirection: 'row'},
  empty: {flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xl},
  emptyText: {...type.heading, color: colors.white, textAlign: 'center'},
});
