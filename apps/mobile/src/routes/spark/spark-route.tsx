import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, StyleSheet, KeyboardAvoidingView} from 'react-native';
import {goBack} from '@/utils/go-back';
import {SparkPile} from '@/features/spark-pile';
import {useSparkSession} from './use-spark-session';
import {type, radii, colors, borders, spacing, touchTarget} from '@/theme';

export const SparkRoute = () => {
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
            onPress={goBack}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>Spark</Text>

          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`${hand.length} kept. Open your hand`}
            onPress={() => router.push('/hand')}
            style={({pressed}) => [styles.kept, pressed && styles.keptPressed]}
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
