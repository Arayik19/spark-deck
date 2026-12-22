import {Text, View} from 'react-native';
import {styles} from './round-progress.styles';

type RoundProgressProps = {
  round: number;
  total: number;
  played: number;
};

/** "Round 2 · Match 4 of 7" with a chunky progress bar. */
export const RoundProgress = ({round, total, played}: RoundProgressProps) => {
  const share = total > 0 ? played / total : 0;

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{min: 0, max: total, now: played}}
    >
      <View style={styles.labels}>
        <Text style={styles.round}>Round {round}</Text>

        <Text style={styles.count}>
          Match {Math.min(played + 1, total)} of {total}
        </Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, {width: `${share * 100}%`}]} />
      </View>
    </View>
  );
};
