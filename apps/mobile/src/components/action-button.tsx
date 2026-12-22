import type {ColorValue} from 'react-native';

import {Text, Pressable, StyleSheet} from 'react-native';
import {type, radii, colors, borders, shadows, spacing, touchTarget} from '@/theme';

type ActionButtonProps = {
  label: string;
  color?: ColorValue;
  isDisabled?: boolean;
  textColor?: ColorValue;
  onPress: () => void;
};

/** A chunky pill button with the hard shadow that sinks when pressed. */
export const ActionButton = ({
  label,
  isDisabled = false,
  color = colors.white,
  textColor = colors.ink,
  onPress,
}: ActionButtonProps) => {
  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        {backgroundColor: color},
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, {color: textColor}]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: touchTarget + 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.pill,
    boxShadow: shadows.small,
  },
  pressed: {boxShadow: shadows.none, transform: [{translateX: 3}, {translateY: 3}]},
  disabled: {opacity: 0.4, boxShadow: shadows.none},
  label: {...type.heading},
});
