import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { color, font } from '@/theme/tokens';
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
  const wash = tone === 'light' ? 'rgba(255,255,255,0.14)' : tone === 'solid' ? 'rgba(40,39,46,0.72)' : 'rgba(28,27,33,0.36)';
  return (
    <View style={[{ isolation: 'isolate', borderRadius: radius, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth * 2, borderColor: tone === 'light' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.13)' }, style]}>
      <BlurView intensity={intensity} tint="dark" style={[StyleSheet.absoluteFill, BEHIND]} pointerEvents="none" />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, BEHIND, { backgroundColor: wash }]} />
      <View pointerEvents="none" style={[BEHIND, { position: 'absolute', left: radius / 2, right: radius / 2, top: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.16)' }]} />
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

/** Segmented control on glass: the selected item gets a brighter lozenge. */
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
  return (
    <Glass radius={height / 2} tone={tone} style={{ height, flexDirection: 'row', alignItems: 'center', padding: 4, gap: 2, alignSelf: stretch ? 'stretch' : 'flex-start' }}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Press
            key={it.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.key)}
            style={{ flex: stretch ? 1 : undefined, height: height - 8, paddingHorizontal: 14, borderRadius: (height - 8) / 2, backgroundColor: on ? 'rgba(255,255,255,0.2)' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: on ? font.heavy : font.bold, fontSize: 13, color: on ? color.paper : 'rgba(247,247,248,0.68)' }}>{it.label}</Txt>
          </Press>
        );
      })}
    </Glass>
  );
}

/** Small glass chip for tags (mood, link number). */
export function GlassChip({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Glass tone="light" radius={12} style={[{ height: 24, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }, style]}>
      {children}
    </Glass>
  );
}
