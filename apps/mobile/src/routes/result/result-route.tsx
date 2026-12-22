import {router, useLocalSearchParams} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {goBack} from '@/utils/go-back';
import {useResult} from './use-result';
import {GutCheck} from '@/features/gut-check';
import {OptionCard} from '@/components/option-card';
import {ActionButton} from '@/components/action-button';
import {type, radii, colors, borders, spacing, touchTarget} from '@/theme';

export const ResultRoute = () => {
  const {winner, runnerUp, gutCheck, setGut, replay, rematch} = useResult();
  // Opened from the Profile history, where the way out is back, not on.
  const {from} = useLocalSearchParams<{from?: string}>();
  const isPast = from === 'profile';

  const handleReplay = () => {
    replay();
    router.replace('/decide');
  };

  const handleRematch = () => {
    rematch();
    router.replace('/decide');
  };

  // Back to Home, closing Spark, Hand and Result.
  const handleStart = () => router.dismissAll();

  if (!winner || !runnerUp) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={[styles.safe, styles.empty]}>
        <Text style={styles.emptyText}>No result yet.</Text>

        <View style={styles.row}>
          <ActionButton label="Back to your hand" onPress={() => router.dismissTo('/hand')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {isPast ? (
        <Pressable
          hitSlop={8}
          style={styles.back}
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={goBack}
        >
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      ) : null}

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>Winner</Text>
        </View>

        <Text style={styles.title}>Your pick</Text>

        <OptionCard tilt={-2} fill="blue" size="large" option={winner} style={styles.card} />

        <Text style={styles.runnerUp}>Runner-up: {runnerUp.label}</Text>

        <GutCheck
          value={gutCheck}
          runnerUpLabel={runnerUp.label}
          onChange={setGut}
          onRematch={handleRematch}
        />
      </ScrollView>

      <View style={styles.footer}>
        <ActionButton label="Replay" onPress={handleReplay} />

        <ActionButton label="Start on it" color={colors.orange} onPress={handleStart} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  back: {
    minHeight: touchTarget,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginHorizontal: spacing.xl,
  },
  backText: {...type.bodyStrong, color: colors.ink},
  content: {padding: spacing.xl, gap: spacing.lg},
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.orange,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillText: {...type.label, color: colors.ink},
  title: {...type.display, color: colors.ink},
  card: {minHeight: 220, marginVertical: spacing.sm},
  runnerUp: {...type.caption, color: colors.muted},
  footer: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  row: {flexDirection: 'row'},
  empty: {justifyContent: 'center', padding: spacing.xl, gap: spacing.xl},
  emptyText: {...type.heading, color: colors.ink, textAlign: 'center'},
});
