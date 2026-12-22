import {StyleSheet} from 'react-native';
import {headerTitle, headerBackText} from '@/styles/text';
import {fill, screen, screenHeader, textLinkArea} from '@/styles/layout';

export const styles = StyleSheet.create({
  safe: screen,
  flex: fill,
  header: screenHeader,
  back: {...textLinkArea, minWidth: 48},
  backText: headerBackText,
  title: headerTitle,
});
