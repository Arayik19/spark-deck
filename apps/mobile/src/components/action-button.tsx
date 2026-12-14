import type {ColorValue} from 'react-native';

import {Pressable, StyleSheet, Text} from 'react-native';
import {borders, colors, radii, shadows, spacing, touchTarget, type} from '@/theme';

type ActionButtonProps = {
  label: string;
  color?: ColorValue;
  textColor?: ColorValue;
  onPress: () => void;
};

/** A chunky pill button with the hard shadow that sinks when pressed. */
export function ActionButton({
  label,
  color = colors.white,
  textColor = colors.ink,
  onPress,
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({pressed}) => [styles.button, {backgroundColor: color}, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={[styles.label, {color: textColor}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: touchTarget + 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  pressed: {boxShadow: shadows.none, transform: [{translateX: 3}, {translateY: 3}]},
  label: {...type.heading},
});
