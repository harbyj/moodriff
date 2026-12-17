import { useColors } from '@/theme/colors';
import { Children, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';

import { curve, reduced, useReducedMotion } from '@/lib/motion';
import { Appear } from './Appear';

/** Children slide up one after another. */
export function Stagger({ children, step = 25, y = 12, start = 0 }: { children: ReactNode; step?: number; y?: number; start?: number }) {
  return (
    <>
      {Children.toArray(children).map((c, i) => (
        <Appear key={(c as { key?: string }).key ?? i} y={y} delay={start + Math.min(i, 10) * step}>
          {c}
        </Appear>
      ))}
    </>
  );
}

/** A progress bar whose fill eases to its new value. */
export function Grow({ value, height = 8, fill, track, style }: { value: number; height?: number; fill: string; track?: string; style?: StyleProp<ViewStyle> }) {
  const color = useColors();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, { toValue: Math.max(0, Math.min(1, value)), duration: reduced() ? 0 : 600, easing: curve.out, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [value, v]);
  // scaleX from the left edge runs on the native driver (width would not).
  return (
    <View style={[{ height, borderRadius: height / 2, backgroundColor: track ?? color.w(0.08), overflow: 'hidden' }, style]}>
      <Animated.View style={{ height, width: '100%', backgroundColor: fill, transformOrigin: 'left', transform: [{ scaleX: v }] }} />
    </View>
  );
}

/** Bumps its child whenever `value` changes (counts, saved state). */
export function Pop({ value, children, to = 1.22, style }: { value: unknown; children: ReactNode; to?: number; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced()) return;
    s.setValue(1);
    Animated.sequence([
      Animated.timing(s, { toValue: to, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(s, { toValue: 1, damping: 9, stiffness: 260, useNativeDriver: true }),
    ]).start();
  }, [value, s, to]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Soft rings breathing out from behind a child (live states). */
export function Pulse({ size, color, children, rings = 2, period = 1800 }: { size: number; color: string; children?: ReactNode; rings?: number; period?: number }) {
  const r = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (r) return;
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: period, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => {
      loop.stop();
      t.setValue(0);
    };
  }, [t, period, r]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {!r
        ? Array.from({ length: rings }, (_, i) => {
            const p = Animated.modulo(Animated.add(t, i / rings), 1);
            return (
              <Animated.View
                key={i}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  borderWidth: 2,
                  borderColor: color,
                  opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
                  transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.45] }) }],
                }}
              />
            );
          })
        : null}
      {children}
    </View>
  );
}

/** Gentle repeating scale for something that wants a tap (the NOW button). */
export function Breathe({ children, amount = 0.04, period = 1400, style }: { children: ReactNode; amount?: number; period?: number; style?: StyleProp<ViewStyle> }) {
  const r = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (r) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: period / 2, easing: curve.inOut, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: period / 2, easing: curve.inOut, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, period, r]);
  return <Animated.View style={[style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + amount] }) }] }]}>{children}</Animated.View>;
}

/** Cross-fades when `k` changes (swapping content in place). */
export function Swap({ k, children, style, y = 8 }: { k: string; children: ReactNode; style?: StyleProp<ViewStyle>; y?: number }) {
  return (
    <Appear key={k} y={y} duration={240} style={style}>
      {children}
    </Appear>
  );
}

/** Shimmering placeholder while something loads. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const color = useColors();
  const r = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (r) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, r]);
  return <Animated.View style={[{ backgroundColor: color.w(0.08), borderRadius: 12, opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }, style]} />;
}
