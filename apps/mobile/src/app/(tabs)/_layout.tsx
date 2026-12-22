import type {ColorValue} from 'react-native';
import type {SymbolViewProps} from 'expo-symbols';

import {SymbolView} from 'expo-symbols';
import {Tabs} from 'expo-router/js-tabs';
import {colors} from '@/theme';
import {tabBar, paperScene, tabBarLabel} from '@/styles/navigation';

type IconName = SymbolViewProps['name'];

// SF Symbols on iOS, Material Symbols on Android and web.
const icons = {
  home: {ios: 'house.fill', android: 'home', web: 'home'},
  decks: {ios: 'rectangle.stack.fill', android: 'playing_cards', web: 'playing_cards'},
  profile: {ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle'},
} satisfies Record<string, IconName>;

const tabIcon = (name: IconName) => {
  const TabIcon = ({size, color}: {color: ColorValue; size: number}) => {
    return <SymbolView name={name} tintColor={color} size={Math.min(size, 24)} />;
  };

  return TabIcon;
};

const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: paperScene,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: tabBarLabel,
        tabBarStyle: tabBar,
      }}
    >
      <Tabs.Screen name="index" options={{title: 'Home', tabBarIcon: tabIcon(icons.home)}} />
      <Tabs.Screen name="decks" options={{title: 'Decks', tabBarIcon: tabIcon(icons.decks)}} />
      <Tabs.Screen
        name="profile"
        options={{title: 'Profile', tabBarIcon: tabIcon(icons.profile)}}
      />
    </Tabs>
  );
};

export default TabsLayout;
