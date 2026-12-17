import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic, Press } from './Press';
import { Mono, Txt } from './Txt';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/**
 * Bottom sheet on React Native's Modal and built-in Animated, so it behaves the
 * same in Expo Go and in builds.
 */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const t = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) setMounted(true);
    Animated.timing(t, {
      toValue: visible ? 1 : 0,
      duration: visible ? 260 : 180,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, t]);
  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,8,10,0.6)', opacity: t }]}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingBottom: insets.bottom + 12,
          borderTopLeftRadius: 34,
          borderTopRightRadius: 34,
          backgroundColor: 'rgba(30,29,35,0.97)',
          borderTopWidth: 1,
          borderColor: color.w(0.12),
          transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }],
        }}>
        <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: color.rule }} />
        </View>
        {title ? (
          <Mono c={color.ash} size={10} style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6 }}>
            {title}
          </Mono>
        ) : null}
        {children}
      </Animated.View>
    </Modal>
  );
}

/** One row in a sheet: icon tile, label, detail, optional right-side note. */
export function SheetRow({
  icon,
  label,
  detail,
  note,
  danger,
  disabled,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  detail?: string;
  note?: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const color = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      scaleTo={0.98}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      hapticOn={null}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 10, opacity: disabled ? 0.45 : 1 }}>
      <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: color.w(0.07), alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontFamily: font.bold, fontSize: 16, color: danger ? color.blush : color.paper }}>{label}</Txt>
        {detail ? <Txt style={{ fontFamily: font.regular, fontSize: 13, lineHeight: 17, color: color.smoke }}>{detail}</Txt> : null}
      </View>
      {note ? <Mono size={9} c={color.ash}>{note}</Mono> : null}
    </Press>
  );
}
