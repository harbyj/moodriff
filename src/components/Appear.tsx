import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

/**
 * Entrance animation driven by a plain animated style. Used instead of
 * Reanimated layout animations (entering/exiting), which crash in Expo Go.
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
  const t = useSharedValue(0);
  useEffect(() => {
    const anim = spring
      ? withSpring(1, { damping: 18, stiffness: 170 })
      : withTiming(1, { duration, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    t.value = withDelay(delay, anim);
  }, [t, delay, duration, spring]);
  const a = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.value) * to,
    transform: [{ translateY: (1 - t.value) * y }, { scale: scale + (1 - scale) * t.value }],
  }));
  return (
    <Animated.View pointerEvents={pointerEvents} style={[style, a]}>
      {children}
    </Animated.View>
  );
}
