import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, KeyboardAvoidingView} from 'react-native';
import {goBack} from '@/utils/go-back';
import {styles} from './spark-route.styles';
import {useSparkSession} from './use-spark-session';
import {FullHand, SparkPile} from '@/features/spark-pile';

export const SparkRoute = () => {
  const {
    card,
    isFull,
    options,
    position,
    pileSize,
    canChoose,
    keptCount,
    keep,
    discard,
    startNewHand,
    startDecision,
  } = useSparkSession();

  const handleChoose = () => {
    if (startDecision()) router.push('/decide');
  };

  const handleOpenHand = () => router.push('/hand');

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

          <View style={styles.back} />
        </View>

        {isFull ? (
          <FullHand
            options={options}
            onChoose={handleChoose}
            onOpenHand={handleOpenHand}
            onStartNewHand={startNewHand}
          />
        ) : (
          <SparkPile
            card={card}
            total={pileSize}
            position={position}
            canChoose={canChoose}
            keptCount={keptCount}
            typedCount={options.length - keptCount}
            onKeep={keep}
            onDiscard={discard}
            onChoose={handleChoose}
            onOpenHand={handleOpenHand}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
