import { router } from 'expo-router';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';

import { Appear } from './Appear';
import { reduced } from '@/lib/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoundButton } from './Buttons';
import { Glass } from './Glass';
import { IconChevron } from './Icons';
import { haptic, Press } from './Press';
import { Mono, Txt } from './Txt';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** A pushed screen: glass back button, big title, scrolling body, optional footer. */
export function Screen({
  title,
  kicker,
  right,
  children,
  footer,
  scroll = true,
  close,
}: {
  title?: string;
  kicker?: string;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  close?: boolean;
}) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const head = (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <RoundButton kind={close ? 'close' : 'back'} onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
        {right ?? <View />}
      </View>
      <Appear y={8}>
        {kicker ? <Mono size={9} style={{ marginTop: 16, marginLeft: 4 }}>{kicker}</Mono> : null}
        {title ? <Txt style={{ marginTop: kicker ? 4 : 14, marginLeft: 4, fontFamily: font.black, fontSize: 32, lineHeight: 35, letterSpacing: -1 }}>{title}</Txt> : null}
      </Appear>
    </View>
  );
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.ink }}>
      <View style={{ flex: 1, paddingTop: insets.top + 4 }}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: footer ? 24 : insets.bottom + 40 }}>
            {head}
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>
            {head}
            {children}
          </View>
        )}
        {footer ? (
          <Appear y={16} style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 12 }}>
            {footer}
          </Appear>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

export function Section({ title, note, children, style }: { title: string; note?: string; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Appear y={12} style={[{ marginTop: 26, paddingHorizontal: 16 }, style]}>
      <View style={{ paddingHorizontal: 4, marginBottom: 10, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
        <Txt style={{ fontFamily: font.black, fontSize: 19, letterSpacing: -0.4 }}>{title}</Txt>
        {note ? <Mono size={8}>{note}</Mono> : null}
      </View>
      {children}
    </Appear>
  );
}

export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Glass tone="solid" radius={22} style={style}>
      {Children.toArray(children).map((c, i) => (
        <Appear key={(c as { key?: string }).key ?? i} y={6} delay={Math.min(i, 6) * 18}>
          {c}
        </Appear>
      ))}
    </Glass>
  );
}

export function Row({
  icon,
  label,
  detail,
  right,
  onPress,
  danger,
  last,
}: {
  icon?: ReactNode;
  label: string;
  detail?: string;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  const color = useColors();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 56, borderBottomWidth: last ? 0 : 1, borderBottomColor: color.w(0.06) }}>
      {icon ? <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: color.w(0.07), alignItems: 'center', justifyContent: 'center' }}>{icon}</View> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={{ fontFamily: font.bold, fontSize: 15, color: danger ? color.blush : color.paper }}>{label}</Txt>
        {detail ? <Txt style={{ fontFamily: font.regular, fontSize: 12.5, lineHeight: 17, color: color.smoke }}>{detail}</Txt> : null}
      </View>
      {right ?? (onPress ? <IconChevron c={color.smoke} /> : null)}
    </View>
  );
  return onPress ? (
    <Press accessibilityRole="button" accessibilityLabel={label} scaleTo={0.985} onPress={onPress}>
      {body}
    </Press>
  ) : (
    body
  );
}

/** A switch drawn in brand colours (paper when on, red is kept for joining). The knob springs across. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const color = useColors();
  const t = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    if (reduced()) t.setValue(on ? 1 : 0);
    else Animated.spring(t, { toValue: on ? 1 : 0, damping: 18, stiffness: 380, mass: 0.6, useNativeDriver: true }).start();
  }, [on, t]);
  return (
    <Press
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hapticOn={null}
      scaleTo={0.94}
      onPressIn={() => {
        haptic.tap();
        onChange(!on);
      }}>
      <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: color.w(0.14), overflow: 'hidden' }}>
        {/* Paper track fades in on the native driver; the knob slides. */}
        <Animated.View style={{ position: 'absolute', inset: 0, borderRadius: 15, backgroundColor: color.paper, opacity: t }} />
        <Animated.View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: color.ash,
            transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
          }}>
          <Animated.View style={{ position: 'absolute', inset: 0, borderRadius: 12, backgroundColor: color.ink, opacity: t }} />
        </Animated.View>
      </View>
    </Press>
  );
}

export function ToggleRow({ label, detail, on, onChange, last, icon }: { label: string; detail?: string; on: boolean; onChange: (v: boolean) => void; last?: boolean; icon?: ReactNode }) {
  return <Row icon={icon} label={label} detail={detail} last={last} right={<Toggle on={on} onChange={onChange} label={label} />} />;
}

/** Small set of choices in pills. */
export function Pills<T extends string>({ items, value, onChange }: { items: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  const color = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Press key={it.key} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(it.key)} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: on ? color.paper : color.w(0.08), justifyContent: 'center' }}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: on ? color.ink : color.ash }}>{it.label}</Txt>
          </Press>
        );
      })}
    </View>
  );
}

/** Re-render every `ms` (countdowns). */
export function useTick(ms = 1000) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return t;
}
