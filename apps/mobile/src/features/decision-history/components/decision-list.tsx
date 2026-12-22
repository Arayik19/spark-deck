import type {Decision} from '@spark-deck/shared';

import {Text, View, Pressable} from 'react-native';
import {GUT_CHECK_LABELS} from '@/constants/gut-check';
import {styles, pillColors} from './decision-list.styles';

type DecisionListProps = {
  decisions: Decision[];
  onOpen: (decision: Decision) => void;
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
