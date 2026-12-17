import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { LinkMark } from './Brand';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/**
 * The double-tap reaction. A pair of links snaps together where you tapped,
 * with small links thrown out around it, then it all fades.
 */
export function RiffBurst({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const color = useColors();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 820, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(onDone);
  }, [t, onDone]);
  const scale = t.interpolate({ inputRange: [0, 0.18, 0.32, 1], outputRange: [0.3, 1.25, 1, 1.05] });
  const opacity = t.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] });
  const rise = t.interpolate({ inputRange: [0, 1], outputRange: [0, -40] });
  const sparks = [0, 1, 2, 3, 4, 5];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
      {sparks.map((k) => {
        const a = (k / sparks.length) * Math.PI * 2 - Math.PI / 2;
        const d = t.interpolate({ inputRange: [0, 1], outputRange: [10, 70] });
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: k % 2 ? color.paper : color.red,
              opacity: t.interpolate({ inputRange: [0, 0.15, 0.6, 1], outputRange: [0, 1, 0.8, 0] }),
              transform: [{ translateX: Animated.multiply(d, Math.cos(a)) }, { translateY: Animated.multiply(d, Math.sin(a)) }],
            }}
          />
        );
      })}
      <Animated.View style={{ opacity, transform: [{ translateY: rise }, { scale }, { rotate: '-8deg' }] }}>
        <LinkMark width={96} tail={false} />
      </Animated.View>
    </View>
  );
}
