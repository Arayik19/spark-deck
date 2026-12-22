import type {ColorValue} from 'react-native';

import {Text, Pressable} from 'react-native';
import {colors} from '@/theme';
import {styles} from './action-button.styles';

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
