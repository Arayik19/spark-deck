import {router, useLocalSearchParams} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView} from 'react-native';
import {colors} from '@/theme';
import {goBack} from '@/utils/go-back';
import {usePastHand} from './use-past-hand';
import {formatDay} from '@/utils/format-day';
import {HandGrid} from '@/features/hand-grid';
import {styles} from './past-hand-route.styles';
import {DeletePastHand} from '@/features/past-hands';
import {ActionButton} from '@/components/action-button';

/** A hand put away earlier (#66): its ideas, and a way to choose between them again. */
export const PastHandRoute = () => {
  const {id} = useLocalSearchParams<{id?: string}>();
  const {hand, canChoose, remove, startDecision} = usePastHand(id);

  const handleChoose = () => {
    if (startDecision()) router.push('/decide');
  };

  const handleDelete = () => {
    remove();
    goBack();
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

        <Text style={styles.title}>Past hand</Text>

        <View style={styles.count} accessibilityLabel={`${hand?.options.length ?? 0} cards`}>
          <Text style={styles.countText}>{hand?.options.length ?? 0}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {hand ? (
          <>
            <Text style={styles.subtitle}>
              Saved {formatDay(hand.savedAt)}, from {hand.deckTitle}.
            </Text>

            <HandGrid options={hand.options} />

            <DeletePastHand onDelete={handleDelete} />
          </>
        ) : (
          <Text style={styles.emptyText}>This hand is no longer here.</Text>
        )}
      </ScrollView>

      {hand ? (
        <View style={styles.footer}>
          <ActionButton
            color={colors.orange}
            label="Pick a winner"
            isDisabled={!canChoose}
            onPress={handleChoose}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
};
