import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSnapshot } from '@/data/store';
import { color, font } from '@/theme/tokens';
import { IconPlus, IconWatch, IconYou } from './Icons';
import { Press } from './Press';
import { Txt } from './Txt';

export const NAV_H = 56;

export function useNavHeight() {
  const insets = useSafeAreaInsets();
  return NAV_H + Math.max(insets.bottom, 8);
}

/** Watch / Add / You. Add is the one red key: it always means "join in". */
export function NavBar({ state, navigateToTab }: BottomTabBarProps) {
  const current = state.routes[state.index]?.name;
  const h = useNavHeight();
  const unread = useSnapshot().activity.some((a) => a.unread);
  const { width, height } = useWindowDimensions();
  if (width > height) return null;
  const item = (key: 'watch' | 'you', label: string, route: 'index' | 'you', Icon: typeof IconWatch) => {
    const on = current === route;
    const c = on ? color.paper : color.smoke;
    return (
      <Press
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        onPress={() => {
          const r = state.routes.find((x) => x.name === route);
          if (!on && r) navigateToTab(r.key);
        }}
        style={{ alignSelf: 'center', minWidth: 64, height: 52, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <View>
          <Icon c={c} />
          {key === 'you' && unread ? (
            <View style={{ position: 'absolute', top: -1, right: -3, width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} />
          ) : null}
        </View>
        <Txt style={{ fontFamily: font.semibold, fontSize: 11, color: c }}>{label}</Txt>
      </Press>
    );
  };
  return (
    <View
      style={{
        height: h,
        paddingBottom: h - NAV_H,
        borderTopWidth: 1,
        borderTopColor: color.hairline,
        backgroundColor: color.ink,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
      }}>
      {item('watch', 'Watch', 'index', IconWatch)}
      <Press
        accessibilityRole="button"
        accessibilityLabel="Add: start a chain or catch a link"
        hapticOn="thud"
        onPress={() => router.push('/start')}
        style={{ width: 56, height: 40, borderRadius: 14, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
        <IconPlus c={color.ink} />
      </Press>
      {item('you', 'You', 'you', IconYou)}
    </View>
  );
}
