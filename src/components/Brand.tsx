import { useColors } from '@/theme/colors';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { color, font } from '@/theme/tokens';
import { Txt } from './Txt';

let n = 0;

/** Two interlocked stadium links. The first link is drawn over the second at the top seam. */
export function LinkMark({
  width,
  first,
  second = color.red,
  tail = true,
}: {
  width: number;
  first?: string;
  second?: string;
  tail?: boolean;
}) {
  const themed = useColors();
  first = first ?? themed.paper;
  const id = `lk${(n = (n + 1) % 100000)}`;
  const h = (width * 60) / 114;
  return (
    <Svg width={width} height={h} viewBox="0 0 114 60">
      <Defs>
        <ClipPath id={id}>
          <Rect x={44} y={0} width={30} height={27} />
        </ClipPath>
      </Defs>
      <Rect x={7.5} y={7.5} width={60} height={45} rx={22.5} fill="none" stroke={first} strokeWidth={15} />
      <Rect x={46.5} y={7.5} width={60} height={45} rx={22.5} fill="none" stroke={second} strokeWidth={15} />
      <Rect x={7.5} y={7.5} width={60} height={45} rx={22.5} fill="none" stroke={first} strokeWidth={15} clipPath={`url(#${id})`} />
      {tail ? <Path d="M39,30 C39,22 41.5,14 46.5,9 L46.5,24 L42,30 Z" fill={second} /> : null}
    </Svg>
  );
}

/** Lowercase "moodriff" wordmark: the "oo" are the two links. */
export function Wordmark({ size = 24, tint, red = color.red }: { size?: number; tint?: string; red?: string }) {
  const themed = useColors();
  tint = tint ?? themed.paper;
  const k = size / 160;
  const w = 163 * k;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="moodriff" style={{ flexDirection: 'row', alignItems: 'center', height: size * 1.1 }}>
      <Txt style={{ fontFamily: font.heavy, fontSize: size, lineHeight: size * 1.1, letterSpacing: -0.035 * size, color: tint }}>m</Txt>
      <View style={{ marginLeft: 4.1 * k, marginRight: 1.4 * k, transform: [{ translateY: size * 0.09 }] }}>
        <LinkMark width={w} first={tint} second={red} />
      </View>
      <Txt style={{ fontFamily: font.heavy, fontSize: size, lineHeight: size * 1.1, letterSpacing: -0.035 * size, color: tint }}>driff</Txt>
    </View>
  );
}

/** Seam between two clips on a timeline: a tiny chain link. */
export function Seam({ h = 18, stroke = color.smoke }: { h?: number; stroke?: string }) {
  return (
    <View style={{ width: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={8} height={h} viewBox="0 0 8 18">
        <Rect x={1} y={1} width={6} height={9.5} rx={3} fill="none" stroke={stroke} strokeWidth={1.4} />
        <Rect x={1} y={7.5} width={6} height={9.5} rx={3} fill="none" stroke={stroke} strokeWidth={1.4} />
      </Svg>
    </View>
  );
}
