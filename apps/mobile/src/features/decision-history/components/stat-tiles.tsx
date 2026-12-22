import {Text, View} from 'react-native';
import {styles} from './stat-tiles.styles';

type StatTilesProps = {
  stats: {label: string; value: string}[];
};

/** A row of numbers, each on its own small card. */
export const StatTiles = ({stats}: StatTilesProps) => {
  return (
    <View style={styles.row}>
      {stats.map(({label, value}) => (
        <View key={label} accessible style={styles.tile} accessibilityLabel={`${label}: ${value}`}>
          <Text style={styles.value}>{value}</Text>

          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
};
