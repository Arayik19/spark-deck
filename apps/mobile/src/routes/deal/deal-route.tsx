import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView, StyleSheet} from 'react-native';
import {useDeal} from './use-deal';
import {goBack} from '@/utils/go-back';
import {DealTable} from '@/features/deal-table';
import {ActionButton} from '@/components/action-button';
import {type, radii, colors, borders, spacing, cardSurface, touchTarget} from '@/theme';

export const DealRoute = () => {
  const {state, play, retry} = useDeal();

  const handlePlay = () => {
    if (play()) router.replace('/spark');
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

        <Text numberOfLines={1} style={styles.title}>
          {state.title ?? 'Dealing'}
        </Text>

        <View style={styles.count} accessibilityLabel={`${state.cards.length} cards`}>
          <Text style={styles.countText}>{state.cards.length}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {state.status === 'error' ? (
          <View style={styles.error} accessibilityLiveRegion="assertive">
            <Text style={styles.errorText}>{state.message}</Text>
          </View>
        ) : null}

        <DealTable cards={state.cards} isDealing={state.status === 'dealing'} />
      </ScrollView>

      <View style={styles.footer}>
        {state.status === 'error' ? (
          <ActionButton label="Try again" onPress={retry} />
        ) : (
          <ActionButton
            color={colors.orange}
            label="Start sparking"
            isDisabled={state.status !== 'done'}
            onPress={handlePlay}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  back: {minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.ink},
  title: {...type.heading, flexShrink: 1, color: colors.ink},
  count: {
    minWidth: 36,
    alignItems: 'center',
    backgroundColor: colors.orange,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  countText: {...type.label, color: colors.ink},
  content: {padding: spacing.xl, gap: spacing.xl},
  error: {...cardSurface, boxShadow: 'none', padding: spacing.lg},
  errorText: {...type.bodyStrong, color: colors.ink},
  footer: {flexDirection: 'row', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg},
});
