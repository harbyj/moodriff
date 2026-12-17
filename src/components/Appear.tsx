import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

import { reduced } from '@/lib/motion';

/**
 * Entrance animation on React Native's built-in Animated (native driver).
 * Deliberately not Reanimated, so it runs the same in Expo Go and in builds.
 */
export function Appear({
  children,
  style,
  y = 0,
  scale = 1,
  delay = 0,
  duration = 280,
  to = 1,
  spring = false,
  pointerEvents,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  y?: number;
  scale?: number;
  delay?: number;
  duration?: number;
  to?: number;
  spring?: boolean;
  pointerEvents?: 'none' | 'auto' | 'box-none' | 'box-only';
}) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced()) {
      // Calm: a quick fade, no travel or scale.
      const a = Animated.timing(t, { toValue: 1, duration: 120, useNativeDriver: true });
      a.start();
      return () => a.stop();
    }
    const anim = spring
      ? Animated.spring(t, { toValue: 1, damping: 18, stiffness: 170, mass: 1, useNativeDriver: true, delay })
      : Animated.timing(t, { toValue: 1, duration, delay, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [t, delay, duration, spring]);
  return (
    <Animated.View
      style={[
        style,
        pointerEvents ? { pointerEvents } : null,
        {
          opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0, to], extrapolate: 'clamp' }),
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) },
            { scale: t.interpolate({ inputRange: [0, 1], outputRange: [scale, 1] }) },
          ],
        },
      ]}>
      {children}
    </Animated.View>
  );
}
