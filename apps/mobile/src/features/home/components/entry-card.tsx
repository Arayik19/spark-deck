import type {ColorValue} from 'react-native';

import {Pressable, StyleSheet, Text} from 'react-native';
import {cardSurface, colors, shadows, spacing, type} from '@/theme';

type EntryCardProps = {
  label: string;
  title: string;
  color: ColorValue;
  description: string;
  onPress?: () => void;
};

export function EntryCard({label, title, color, description, onPress}: EntryCardProps) {
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole="button"
      style={({pressed}) => [styles.card, {backgroundColor: color}, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {...cardSurface, gap: spacing.sm, padding: spacing.xl, minHeight: 150},
  // Pressing pushes the card "down" into its shadow.
  pressed: {boxShadow: shadows.small, transform: [{translateX: 3}, {translateY: 3}]},
  label: {...type.label, color: colors.white},
  title: {...type.title, color: colors.white},
  description: {...type.body, color: colors.white},
});
