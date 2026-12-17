import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

import { color, font } from '@/theme/tokens';
import { LinkMark } from './Brand';
import { IconBack, IconClose } from './Icons';
import { Press } from './Press';
import { Txt } from './Txt';

type Tone = 'red' | 'paper' | 'ink' | 'outline';

const tones: Record<Tone, { bg: string; fg: string; border?: string }> = {
  red: { bg: color.red, fg: color.ink },
  paper: { bg: color.paper, fg: color.ink },
  ink: { bg: color.ink, fg: color.paper },
  outline: { bg: 'transparent', fg: color.paper, border: color.rule },
};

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
  const t = tones[tone];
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
        },
        style,
      ]}>
      {chain ? <LinkMark width={26} first={color.paper} second={color.ink} tail={false} /> : null}
      {icon}
      <Txt style={{ fontFamily: tone === 'red' ? font.heavy : font.bold, fontSize: 16, color: t.fg, letterSpacing: -0.16 }}>{label}</Txt>
    </Press>
  );
}

export function RoundButton({ kind = 'back', onPress, label }: { kind?: 'back' | 'close'; onPress: () => void; label?: string }) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label ?? (kind === 'back' ? 'Back' : 'Close')}
      onPress={onPress}
      hitSlop={6}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(21,20,25,0.55)', alignItems: 'center', justifyContent: 'center' }}>
      {kind === 'back' ? <IconBack c={color.paper} /> : <IconClose c={color.paper} />}
    </Press>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{
        height: 34,
        paddingHorizontal: 14,
        borderRadius: 17,
        borderWidth: 1,
        borderColor: on ? color.paper : color.rule,
        backgroundColor: on ? color.paper : 'transparent',
        justifyContent: 'center',
      }}>
      <Txt style={{ fontFamily: font.semibold, fontSize: 13, color: on ? color.ink : color.paper }}>{label}</Txt>
    </Press>
  );
}

export function Radio({ on }: { on: boolean }) {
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
