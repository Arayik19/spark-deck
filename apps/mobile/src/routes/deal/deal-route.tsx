import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, Pressable, ScrollView} from 'react-native';
import {colors} from '@/theme';
import {useDeal} from './use-deal';
import {goBack} from '@/utils/go-back';
import {styles} from './deal-route.styles';
import {DealTable} from '@/features/deal-table';
import {ActionButton} from '@/components/action-button';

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
