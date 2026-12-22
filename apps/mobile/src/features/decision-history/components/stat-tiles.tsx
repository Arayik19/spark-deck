import {Text, View, StyleSheet} from 'react-native';
import {type, colors, shadows, spacing, cardSurface} from '@/theme';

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

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: spacing.md},
  tile: {
    ...cardSurface,
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    boxShadow: shadows.small,
  },
  value: {...type.title, color: colors.ink},
  label: {...type.caption, color: colors.muted},
});
