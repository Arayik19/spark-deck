import type {ColorValue} from 'react-native';
import type {SymbolViewProps} from 'expo-symbols';

import {SymbolView} from 'expo-symbols';
import {Tabs} from 'expo-router/js-tabs';
import {fonts, colors, borders} from '@/theme';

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
        sceneStyle: {backgroundColor: colors.paper},
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {fontFamily: fonts.bodySemiBold, fontSize: 11},
        tabBarStyle: {
          backgroundColor: colors.white,
          // A top border eats into the bar's fixed height and clips the
          // labels, so the ink rule is drawn as a zero-blur shadow instead.
          borderTopWidth: 0,
          boxShadow: `0 -${borders.width}px 0 ${borders.color}`,
        },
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
