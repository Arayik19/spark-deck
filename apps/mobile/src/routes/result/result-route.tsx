import {router, useLocalSearchParams} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView} from 'react-native';
import {colors} from '@/theme';
import {goBack} from '@/utils/go-back';
import {useResult} from './use-result';
import {styles} from './result-route.styles';
import {GutCheck} from '@/features/gut-check';
import {OptionCard} from '@/components/option-card';
import {ActionButton} from '@/components/action-button';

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
