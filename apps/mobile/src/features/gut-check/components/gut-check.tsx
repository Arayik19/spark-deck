import type {GutCheck as GutCheckValue} from '@spark-deck/shared';

import {GUT_CHECKS} from '@spark-deck/shared';
import {Text, View, Pressable} from 'react-native';
import {colors} from '@/theme';
import {styles} from './gut-check.styles';
import {GUT_CHECK_ADVICE} from '../constants';
import {GUT_CHECK_LABELS} from '@/constants/gut-check';
import {ActionButton} from '@/components/action-button';

type GutCheckProps = {
  runnerUpLabel: string;
  value?: GutCheckValue;
  onRematch: () => void;
  onChange: (value: GutCheckValue) => void;
};

/**
 * "How does that feel?" with Relieved / Unsure / Let down, then advice for
 * the answer. Let down offers a rematch with the runner-up.
 */
export const GutCheck = ({value, runnerUpLabel, onChange, onRematch}: GutCheckProps) => {
  return (
    <View style={styles.wrap}>
      <Text style={styles.question}>How does that feel?</Text>

      <View style={styles.chips} accessibilityRole="radiogroup">
        {GUT_CHECKS.map((option) => {
          const selected = option === value;

          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{selected}}
              onPress={() => onChange(option)}
              style={({pressed}) => [
                styles.chip,
                selected && styles.chipSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.chipText}>{GUT_CHECK_LABELS[option]}</Text>
            </Pressable>
          );
        })}
      </View>

      {value ? (
        <View style={styles.advice} accessibilityLiveRegion="polite">
          <Text style={styles.adviceText}>{GUT_CHECK_ADVICE[value]}</Text>

          {value === 'letDown' ? (
            <Text style={styles.runnerUp}>Runner-up: {runnerUpLabel}</Text>
          ) : null}

          {value === 'letDown' ? (
            <View style={styles.rematch}>
              <ActionButton
                color={colors.blue}
                textColor={colors.white}
                label="Rematch the final"
                onPress={onRematch}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};
