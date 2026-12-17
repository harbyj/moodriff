import { Tabs } from 'expo-router/tabs';

import { NavBar } from '@/components/NavBar';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

export default function TabsLayout() {
  const color = useColors();
  return (
    <Tabs
      tabBar={(props) => <NavBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.ink }, animation: 'shift' }}>
      <Tabs.Screen name="index" options={{ title: 'Watch' }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover' }} />
      <Tabs.Screen name="inbox" options={{ title: 'Inbox' }} />
      <Tabs.Screen name="you" options={{ title: 'You' }} />
    </Tabs>
  );
}
