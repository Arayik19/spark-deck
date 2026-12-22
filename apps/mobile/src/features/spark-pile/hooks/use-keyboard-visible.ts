import {Keyboard} from 'react-native';
import {useState, useEffect} from 'react';

/**
 * Whether the on-screen keyboard is up. Always false on web, where the
 * browser resizes the page itself.
 */
export const useKeyboardVisible = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setIsVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setIsVisible(false));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return isVisible;
};
