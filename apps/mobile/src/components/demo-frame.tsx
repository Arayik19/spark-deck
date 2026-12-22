import type {ReactNode} from 'react';

import {Text, View, Linking, Pressable, StyleSheet, useWindowDimensions} from 'react-native';
import {REPO_URL, USES_SAMPLE_DECKS} from '@/constants/demo';
import {type, colors, spacing, cardSurface, touchTarget} from '@/theme';

type DemoFrameProps = {children: ReactNode};

const PHONE_WIDTH = 402;
const PHONE_HEIGHT = 844;
// Below these widths there is no room for the phone, then for the intro next to it.
const FRAME_FROM = 600;
const INTRO_FROM = 900;

/**
 * The page around the app in the portfolio web demo. On a wide screen the app
 * sits in a phone-sized card next to a short intro; on a phone it fills the
 * screen. The same views render at every width, so resizing keeps app state.
 */
export const DemoFrame = ({children}: DemoFrameProps) => {
  const {width, height} = useWindowDimensions();
  const isFramed = width >= FRAME_FROM;
  const phoneHeight = Math.min(PHONE_HEIGHT, height - spacing.xxl * 2);

  return (
    <View style={[styles.page, isFramed && styles.pageFramed]}>
      {width >= INTRO_FROM ? (
        <View key="intro" style={styles.intro}>
          <Text style={styles.title}>Spark Deck</Text>

          <Text style={styles.body}>
            A card-based creativity app. Draw prompt cards, keep the ideas that click, then play
            them head-to-head until one is left.
          </Text>

          <Text style={styles.note}>
            Built with React Native and Expo. This is the mobile app running in your browser
            {USES_SAMPLE_DECKS ? ', with sample decks in place of live AI.' : '.'}
          </Text>

          <Pressable
            style={styles.link}
            accessibilityRole="link"
            onPress={() => void Linking.openURL(REPO_URL)}
          >
            <Text style={styles.linkText}>View the code on GitHub</Text>
          </Pressable>
        </View>
      ) : null}

      <View key="app" style={isFramed ? [styles.phone, {height: phoneHeight}] : styles.full}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: colors.paper},
  pageFramed: {
    gap: spacing.xxl * 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  full: {flex: 1},
  phone: {...cardSurface, width: PHONE_WIDTH, overflow: 'hidden'},
  intro: {width: 360, gap: spacing.lg},
  title: {...type.display, color: colors.ink},
  body: {...type.body, color: colors.ink},
  note: {...type.body, color: colors.muted},
  link: {minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start'},
  linkText: {...type.bodyStrong, color: colors.blue, textDecorationLine: 'underline'},
});
