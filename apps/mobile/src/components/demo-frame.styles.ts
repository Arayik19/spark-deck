import {StyleSheet} from 'react-native';
import {type, colors, spacing} from '@/theme';
import {cardSurface} from '@/styles/surfaces';
import {fill, screen, textLinkArea} from '@/styles/layout';

const PHONE_WIDTH = 402;

export const styles = StyleSheet.create({
  page: screen,
  pageFramed: {
    gap: spacing.xxl * 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  full: fill,
  phone: {...cardSurface, width: PHONE_WIDTH, overflow: 'hidden'},
  intro: {width: 360, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  body: {...type.body, color: colors.ink},
  note: {...type.body, color: colors.muted},
  link: {...textLinkArea, alignSelf: 'flex-start'},
  linkText: {...type.bodyStrong, color: colors.blue, textDecorationLine: 'underline'},
});
