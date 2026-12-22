import type {ColorValue} from 'react-native';

import {Text, Pressable} from 'react-native';
import {styles} from './entry-card.styles';

type EntryCardProps = {
  label: string;
  title: string;
  color: ColorValue;
  description: string;
  onPress?: () => void;
};

export const EntryCard = ({color, label, title, description, onPress}: EntryCardProps) => {
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [styles.card, {backgroundColor: color}, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>{description}</Text>
    </Pressable>
  );
};
