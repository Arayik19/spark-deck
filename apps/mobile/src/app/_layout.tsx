import {useEffect} from 'react';
import {Stack} from 'expo-router';
import {useFonts} from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {fontAssets} from '@/theme';
import {fill} from '@/styles/layout';
import {IS_DEMO} from '@/constants/demo';
import {DemoFrame} from '@/components/demo-frame';
import {inkScene, paperScene} from '@/styles/navigation';

// Keep the native splash up until the fonts are ready, so text never
// flashes in the system font first.
void SplashScreen.preventAutoHideAsync();

const RootLayout = () => {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) console.warn('Font loading failed', fontError);
    if (ready) SplashScreen.hide();
  }, [ready, fontError]);

  if (!ready) return null;

  const screens = (
    <Stack screenOptions={{contentStyle: paperScene}}>
      <Stack.Screen name="(tabs)" options={{headerShown: false}} />

      <Stack.Screen name="spark" options={{headerShown: false}} />

      <Stack.Screen name="hand" options={{headerShown: false}} />

      <Stack.Screen name="past-hand" options={{headerShown: false}} />

      <Stack.Screen name="decide" options={{headerShown: false, contentStyle: inkScene}} />

      <Stack.Screen name="result" options={{headerShown: false}} />

      <Stack.Screen name="create-deck" options={{headerShown: false}} />

      <Stack.Screen name="deal" options={{headerShown: false}} />
    </Stack>
  );

  return (
    <GestureHandlerRootView style={fill}>
      {IS_DEMO ? <DemoFrame>{screens}</DemoFrame> : screens}
    </GestureHandlerRootView>
  );
};

export default RootLayout;
