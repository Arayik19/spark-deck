import type {ColorValue} from 'react-native';

import {Pressable, StyleSheet, Text} from 'react-native';
import {borders, colors, radii, shadows, spacing, touchTarget, type} from '@/theme';

type ActionButtonProps = {
  label: string;
  color?: ColorValue;
  textColor?: ColorValue;
  isDisabled?: boolean;
  onPress: () => void;
};

/** A chunky pill button with the hard shadow that sinks when pressed. */
export function ActionButton({
  label,
  color = colors.white,
  textColor = colors.ink,
  isDisabled = false,
  onPress,
}: ActionButtonProps) {
  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}
      style={({pressed}) => [
        styles.button,
        {backgroundColor: color},
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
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
  disabled: {opacity: 0.4, boxShadow: shadows.none},
  label: {...type.heading},
});
