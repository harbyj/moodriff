import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

import { font, type Palette } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { LinkMark } from './Brand';
import { Glass } from './Glass';
import { IconBack, IconClose } from './Icons';
import { Press } from './Press';
import { Txt } from './Txt';

type Tone = 'red' | 'paper' | 'ink' | 'outline';

const tonesFor = (color: Palette): Record<Tone, { bg: string; fg: string; border?: string }> => ({
  red: { bg: color.red, fg: color.onRed },
  paper: { bg: color.paper, fg: color.ink },
  ink: { bg: color.ink, fg: color.paper },
  outline: { bg: color.w(0.08), fg: color.paper, border: color.w(0.14) },
});

export function Button({
  label,
  onPress,
  tone = 'red',
  height = 54,
  icon,
  chain,
  style,
  disabled,
  a11y,
}: {
  label: string;
  onPress?: () => void;
  tone?: Tone;
  height?: number;
  icon?: ReactNode;
  /** Show the two-link mark (used on joining actions). */
  chain?: boolean;
  style?: ViewStyle;
  disabled?: boolean;
  a11y?: string;
}) {
  const color = useColors();
  const t = tonesFor(color)[tone];
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      disabled={disabled}
      onPress={onPress}
      hapticOn={tone === 'red' ? 'thud' : 'tap'}
      style={[
        {
          height,
          borderRadius: height / 2,
          backgroundColor: t.bg,
          borderWidth: t.border ? 1 : 0,
          borderColor: t.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          opacity: disabled ? 0.4 : 1,
          ...(tone === 'red' ? { shadowColor: color.red, shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } } : null),
        },
        style,
      ]}>
      {chain ? <LinkMark width={26} first={tone === 'red' ? color.onRed : color.paper} second={tone === 'red' ? color.night : color.ink} tail={false} /> : null}
      {icon}
      <Txt style={{ fontFamily: font.black, fontSize: 16, color: t.fg, letterSpacing: -0.16 }}>{label}</Txt>
    </Press>
  );
}

export function RoundButton({ kind = 'back', onPress, label }: { kind?: 'back' | 'close'; onPress: () => void; label?: string }) {
  const color = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label ?? (kind === 'back' ? 'Back' : 'Close')}
      onPress={onPress}
      hitSlop={6}>
      <Glass radius={22} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        {kind === 'back' ? <IconBack c={color.paper} /> : <IconClose c={color.paper} />}
      </Glass>
    </Press>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const color = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{
        height: 36,
        paddingHorizontal: 15,
        borderRadius: 18,
        backgroundColor: on ? color.paper : color.w(0.08),
        justifyContent: 'center',
      }}>
      <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: on ? color.ink : color.ash }}>{label}</Txt>
    </Press>
  );
}

export function Radio({ on }: { on: boolean }) {
  const color = useColors();
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: on ? color.paper : color.rule,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: on ? color.paper : 'transparent' }} />
    </View>
  );
}
