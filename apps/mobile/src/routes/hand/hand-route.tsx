import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView} from 'react-native';
import {useHand} from './use-hand';
import {goBack} from '@/utils/go-back';
import {ActionButton} from '@/components/action-button';
import {HandGrid, AddOption} from '@/features/hand-grid';
import {type, radii, colors, borders, spacing, touchTarget} from '@/theme';

export const HandRoute = () => {
  const {options, isFull, add, remove, startDecision} = useHand();
  const canChoose = options.length >= 2;

  let subtitle = 'You need at least two cards to choose between.';

  if (isFull) {
    subtitle = 'Your hand is full. Pick a winner, or remove a card to draw another.';
  } else if (canChoose) {
    subtitle = 'Play these head-to-head until one is left.';
  }

  const handleChoose = () => {
    if (startDecision()) router.push('/decide');
  };

  // Back to the Spark screen if it is under this one, otherwise open it.
  const handleDrawMore = () => router.dismissTo('/spark');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      >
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

          <Text style={styles.title}>Your hand</Text>

          <View style={styles.count} accessibilityLabel={`${options.length} cards`}>
            <Text style={styles.countText}>{options.length}</Text>
          </View>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <HandGrid options={options} onRemove={remove} />

          <AddOption onAdd={add} />
        </ScrollView>

        <View style={styles.footer}>
          {isFull ? null : <ActionButton label="Draw more cards" onPress={handleDrawMore} />}

          <ActionButton
            color={colors.orange}
            label="Pick a winner"
            isDisabled={!canChoose}
            onPress={handleChoose}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  flex: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  back: {minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.ink},
  title: {...type.heading, color: colors.ink},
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
  subtitle: {...type.body, color: colors.muted},
  footer: {gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg},
});
