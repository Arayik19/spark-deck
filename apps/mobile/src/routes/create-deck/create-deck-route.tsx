import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView} from 'react-native';
import {DeckForm} from '@/features/deck-form';
import {useCreateDeck} from './use-create-deck';
import {ActionButton} from '@/components/action-button';
import {type, colors, spacing, touchTarget} from '@/theme';

export function CreateDeckRoute() {
  const {draft, canDeal, update, toggle} = useCreateDeck();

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
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>New AI deck</Text>

          <View style={styles.back} />
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>
            One sentence is enough. We deal 8 to 15 prompt cards for it.
          </Text>

          <DeckForm
            draft={draft}
            onConstraintToggle={toggle}
            onModeChange={(mode) => update({mode})}
            onVibeChange={(vibe) => update({vibe})}
            onTopicChange={(topic) => update({topic})}
          />
        </ScrollView>

        <View style={styles.footer}>
          <ActionButton
            label="Deal my deck"
            color={colors.orange}
            isDisabled={!canDeal}
            onPress={() => router.push('/deal')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  back: {minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.ink},
  title: {...type.heading, color: colors.ink},
  content: {padding: spacing.xl, gap: spacing.xl},
  subtitle: {...type.body, color: colors.muted},
  footer: {flexDirection: 'row', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg},
});
