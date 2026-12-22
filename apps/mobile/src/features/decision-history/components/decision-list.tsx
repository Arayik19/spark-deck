import type {ColorValue} from 'react-native';
import type {Decision, GutCheck} from '@spark-deck/shared';

import {Text, View, Pressable, StyleSheet} from 'react-native';
import {GUT_CHECK_LABELS} from '@/constants/gut-check';
import {type, radii, colors, borders, shadows, spacing, cardSurface} from '@/theme';

type DecisionListProps = {
  decisions: Decision[];
  onOpen: (decision: Decision) => void;
};

const pillColors: Record<GutCheck, {text: ColorValue; background: ColorValue}> = {
  relieved: {text: colors.ink, background: colors.orange},
  unsure: {text: colors.ink, background: colors.white},
  letDown: {text: colors.white, background: colors.ink},
};

/** "22 Dec", with the year only when it isn't this one. */
const formatDay = (iso: string) => {
  const date = new Date(iso);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: isThisYear ? undefined : 'numeric',
  });
};

/** Past decisions, newest first: what won, what it beat and how it felt. */
export const DecisionList = ({decisions, onOpen}: DecisionListProps) => {
  return (
    <View style={styles.list}>
      {decisions.map((decision) => {
        const {id, winner, runnerUp, gutCheck, decidedAt} = decision;
        const pill = gutCheck ? pillColors[gutCheck] : undefined;

        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityHint="Opens the result"
            onPress={() => onOpen(decision)}
            style={({pressed}) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.header}>
              <Text style={styles.date}>{formatDay(decidedAt)}</Text>

              {gutCheck && pill ? (
                <View style={[styles.pill, {backgroundColor: pill.background}]}>
                  <Text style={[styles.pillText, {color: pill.text}]}>
                    {GUT_CHECK_LABELS[gutCheck]}
                  </Text>
                </View>
              ) : (
                <Text style={styles.unanswered}>How does it feel?</Text>
              )}
            </View>

            <Text numberOfLines={2} style={styles.winner}>
              {winner.label}
            </Text>

            <Text numberOfLines={1} style={styles.date}>
              Runner-up: {runnerUp.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {gap: spacing.lg},
  card: {...cardSurface, gap: spacing.sm, padding: spacing.lg},
  pressed: {boxShadow: shadows.small, transform: [{translateX: 3}, {translateY: 3}]},
  header: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {...type.caption, color: colors.muted},
  winner: {...type.heading, color: colors.ink},
  unanswered: {...type.caption, color: colors.blue, textDecorationLine: 'underline'},
  pill: {
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillText: {...type.label, fontSize: 10},
});
