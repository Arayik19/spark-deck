import { StyleSheet, Text, View, type ColorValue } from 'react-native';

import { cardSurface, colors, spacing, type } from '@/theme';

type EntryCardProps = {
  label: string;
  title: string;
  description: string;
  color: ColorValue;
};

export function EntryCard({ label, title, description, color }: EntryCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: color }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardSurface, gap: spacing.sm, padding: spacing.xl, minHeight: 150 },
  label: { ...type.label, color: colors.white },
  title: { ...type.title, color: colors.white },
  description: { ...type.body, color: colors.white },
});
