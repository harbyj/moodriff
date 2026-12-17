import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSnapshot } from '@/data/store';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';
import { Glass } from './Glass';
import { IconChat, IconPlus, IconSearch, IconWatch, IconYou } from './Icons';
import { Press } from './Press';
import { Txt } from './Txt';

export const NAV_H = 62;

/** How much room to leave at the bottom of a tab screen for the floating bar. */
export function useNavHeight() {
  const insets = useSafeAreaInsets();
  return NAV_H + Math.max(insets.bottom - 6, 14) + 8;
}

const TABS = [
  { route: 'index', label: 'Watch', Icon: IconWatch },
  { route: 'discover', label: 'Discover', Icon: IconSearch },
  { route: 'inbox', label: 'Inbox', Icon: IconChat },
  { route: 'you', label: 'You', Icon: IconYou },
] as const;

/**
 * Floating glass tab bar, detached from the edge so footage runs underneath.
 * The red key beside it always means "join in": start a chain or catch a link.
 */
export function NavBar(props: BottomTabBarProps) {
  // Over Watch's footage the bar stays dark; elsewhere it follows the theme.
  return props.state.routes[props.state.index]?.name === 'index' ? (
    <Dark>
      <Bar {...props} />
    </Dark>
  ) : (
    <Bar {...props} />
  );
}

function Bar({ state, navigateToTab }: BottomTabBarProps) {
  const color = useColors();
  const current = state.routes[state.index]?.name;
  const insets = useSafeAreaInsets();
  const snap = useSnapshot();
  const unread = snap.activity.some((a) => a.unread);
  const chats = snap.conversations.reduce((n, c) => n + c.unread, 0);
  const { width, height } = useWindowDimensions();
  if (width > height) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom - 6, 14), height: NAV_H, flexDirection: 'row', gap: 10 }}>
      <Glass radius={NAV_H / 2} intensity={45} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, gap: 2 }}>
        {TABS.map(({ route, label, Icon }) => {
          const on = current === route;
          const c = on ? color.paper : color.t(0.66);
          const dot = (route === 'you' && unread) || (route === 'inbox' && chats > 0);
          return (
            <Press
              key={route}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: on }}
              onPress={() => {
                const r = state.routes.find((x) => x.name === route);
                if (!on && r) navigateToTab(r.key);
              }}
              style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: on ? color.w(0.16) : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <View>
                <Icon c={c} size={23} active={on} />
                {dot ? <View style={{ position: 'absolute', top: -1, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: color.red, borderWidth: 1.5, borderColor: color.dark ? '#2A2930' : '#FFFFFF' }} /> : null}
              </View>
              <Txt style={{ fontFamily: on ? font.heavy : font.bold, fontSize: 10, color: c }}>{label}</Txt>
            </Press>
          );
        })}
      </Glass>
      <Press
        accessibilityRole="button"
        accessibilityLabel="Start a chain or catch a link"
        hapticOn="thud"
        onPress={() => router.push('/start')}
        style={{ width: NAV_H, height: NAV_H, borderRadius: NAV_H / 2, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center', shadowColor: color.red, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 8 } }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, top: 1, height: 1, backgroundColor: color.w(0.4) }} />
        <IconPlus c={color.paper} size={26} w={2.6} />
      </Press>
    </View>
  );
}
