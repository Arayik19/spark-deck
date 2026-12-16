import {KeyboardAvoidingView, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import {SparkPile} from '@/features/spark-pile';
import {borders, colors, radii, spacing, touchTarget, type} from '@/theme';
import {useSparkSession} from './use-spark-session';

export function SparkRoute() {
  const {card, hand, position, pileSize, keep, discard} = useSparkSession();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* RN difference: the keyboard covers content instead of resizing the
          viewport, so on iOS we pad the screen by the keyboard's height. */}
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

          <Text style={styles.title}>Spark</Text>

          <Pressable
            hitSlop={8}
            style={({pressed}) => [styles.kept, pressed && styles.keptPressed]}
            accessibilityRole="button"
            accessibilityLabel={`${hand.length} kept. Open your hand`}
            onPress={() => router.push('/hand')}
          >
            <Text style={styles.keptText}>Kept {hand.length}</Text>
          </Pressable>
        </View>

        <SparkPile
          card={card}
          total={pileSize}
          position={position}
          onKeep={keep}
          onDiscard={discard}
        />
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
  back: {minHeight: touchTarget, justifyContent: 'center'},
  backText: {...type.bodyStrong, color: colors.ink},
  title: {...type.heading, color: colors.ink},
  kept: {
    backgroundColor: colors.orange,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  keptPressed: {opacity: 0.7},
  keptText: {...type.label, color: colors.ink},
});
