import { BlurView } from 'expo-blur';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { reduced } from '@/lib/motion';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Press } from './Press';
import { Txt } from './Txt';

// Paint the glass under the content on web too, where svg and inputs are not positioned.
const BEHIND = { zIndex: -1 } as const;

/**
 * Frosted glass surface: blur of whatever is behind, a smoky tint, a hairline
 * edge and a soft top highlight. Every floating control in the app sits on it.
 */
export function Glass({
  children,
  style,
  radius = 22,
  tone = 'dark',
  intensity = 38,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  /** dark: over footage. light: a brighter chip on glass. solid: over plain ink. */
  tone?: 'dark' | 'light' | 'solid';
  intensity?: number;
}) {
  const color = useColors();
  const g = color.glass;
  const wash = tone === 'light' ? g.light : tone === 'solid' ? g.solid : g.dark;
  return (
    <View style={[{ isolation: 'isolate', borderRadius: radius, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth * 2, borderColor: tone === 'light' ? g.edgeLight : g.edge }, style]}>
      {intensity > 0 ? <BlurView intensity={intensity} tint={g.tint} style={[StyleSheet.absoluteFill, BEHIND]} pointerEvents="none" /> : null}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, BEHIND, { backgroundColor: wash }]} />
      <View pointerEvents="none" style={[BEHIND, { position: 'absolute', left: radius / 2, right: radius / 2, top: 0, height: 1, backgroundColor: g.highlight }]} />
      {children}
    </View>
  );
}

/** Round glass button for back, close, more. */
export function GlassButton({ onPress, label, children, size = 44, tone = 'dark' }: { onPress: () => void; label: string; children: ReactNode; size?: number; tone?: 'dark' | 'solid' }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}>
      <Glass radius={size / 2} tone={tone} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </Glass>
    </Press>
  );
}

/** Segmented control on glass: a brighter lozenge slides to the selected item. */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  height = 44,
  tone = 'dark',
  stretch,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (k: T) => void;
  height?: number;
  tone?: 'dark' | 'solid';
  stretch?: boolean;
}) {
  const color = useColors();
  const [frames, setFrames] = useState<Record<string, { x: number; w: number }>>({});
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  const f = frames[value];
  useEffect(() => {
    if (!f) return;
    if (!placed.current || reduced()) {
      x.setValue(f.x);
      placed.current = true;
      return;
    }
    // Native driver: the lozenge slides on the UI thread, the tap is handled at once.
    Animated.spring(x, { toValue: f.x, damping: 22, stiffness: 340, mass: 0.7, useNativeDriver: true }).start();
  }, [f?.x, x, f]);
  return (
    <Glass radius={height / 2} tone={tone} style={{ height, flexDirection: 'row', alignItems: 'center', padding: 4, gap: 2, alignSelf: stretch ? 'stretch' : 'flex-start' }}>
      {f ? (
        <Animated.View
          pointerEvents="none"
          style={{ position: 'absolute', top: 4, left: 0, height: height - 8, borderRadius: (height - 8) / 2, backgroundColor: color.w(0.2), width: f.w, transform: [{ translateX: x }] }}
        />
      ) : null}
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Press
            key={it.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.key)}
            onLayout={(e) => {
              const { x: lx, width } = e.nativeEvent.layout;
              setFrames((p) => (p[it.key]?.x === lx && p[it.key]?.w === width ? p : { ...p, [it.key]: { x: lx, w: width } }));
            }}
            style={{ flex: stretch ? 1 : undefined, height: height - 8, paddingHorizontal: 14, borderRadius: (height - 8) / 2, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: on ? font.heavy : font.bold, fontSize: 13, color: on ? color.paper : color.t(0.68) }}>{it.label}</Txt>
          </Press>
        );
      })}
    </Glass>
  );
}

/** Small glass chip for tags (mood, link number). */
export function GlassChip({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    // Small tags skip the live blur (cheap tint only): fewer blur layers over moving video.
    <Glass tone="light" intensity={0} radius={12} style={[{ backgroundColor: useColors().glass.chip, height: 24, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }, style]}>
      {children}
    </Glass>
  );
}
