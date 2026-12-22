import type {Decision} from '@spark-deck/shared';

import {router} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Text, View, ScrollView, StyleSheet} from 'react-native';
import {useProfile} from './use-profile';
import {ActionButton} from '@/components/action-button';
import {type, colors, spacing, cardSurface} from '@/theme';
import {StatTiles, DecisionList} from '@/features/decision-history';

/** Profile tab (#57): a few numbers and past decisions. Tapping one reopens its result. */
export const ProfileRoute = () => {
  const {stats, decisions, open} = useProfile();

  const handleOpen = (decision: Decision) => {
    open(decision);
    router.push({pathname: '/result', params: {from: 'profile'}});
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <StatTiles stats={stats} />

        <Text style={styles.sectionTitle}>Your decisions</Text>

        {decisions.length > 0 ? (
          <DecisionList decisions={decisions} onOpen={handleOpen} />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Nothing decided yet. Play a few options head-to-head and the winner lands here.
            </Text>

            <View style={styles.row}>
              <ActionButton
                color={colors.orange}
                label="Make a choice"
                onPress={() => router.push('/hand')}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  content: {padding: spacing.xl, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  sectionTitle: {...type.heading, color: colors.ink, marginTop: spacing.sm},
  empty: {
    ...cardSurface,
    boxShadow: 'none',
    gap: spacing.lg,
    padding: spacing.xl,
    borderStyle: 'dashed',
  },
  emptyText: {...type.body, color: colors.muted, textAlign: 'center'},
  row: {flexDirection: 'row'},
});
