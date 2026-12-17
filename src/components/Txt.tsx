import { Text, type TextProps, type TextStyle } from 'react-native';

import { useColors } from '@/theme/colors';
import { font, type Palette } from '@/theme/tokens';

type Variant = 'body' | 'ui' | 'title' | 'display' | 'mono';

const make = (color: Palette): Record<Variant, TextStyle> => ({
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.ash },
  ui: { fontFamily: font.bold, fontSize: 14, color: color.paper },
  title: { fontFamily: font.heavy, fontSize: 30, letterSpacing: -0.9, color: color.paper },
  display: { fontFamily: font.black, fontSize: 60, letterSpacing: -2.4, color: color.paper },
  mono: { fontFamily: font.mono, fontSize: 10, letterSpacing: 1, color: color.smoke },
});
const cache = new Map<Palette, Record<Variant, TextStyle>>();
const baseFor = (p: Palette) => cache.get(p) ?? (cache.set(p, make(p)), cache.get(p)!);

export function Txt({ v = 'ui', style, ...rest }: TextProps & { v?: Variant }) {
  const color = useColors();
  return <Text allowFontScaling={false} {...rest} style={[baseFor(color)[v], style]} />;
}

/** Uppercase timecode / role / city label in JetBrains Mono. */
export function Mono({
  children,
  c,
  size = 10,
  style,
  ...rest
}: TextProps & { c?: string; size?: number }) {
  const color = useColors();
  return (
    <Txt v="mono" {...rest} style={[{ color: c ?? color.smoke, fontSize: size, letterSpacing: size * 0.1 }, style]}>
      {typeof children === 'string' ? children.toUpperCase() : children}
    </Txt>
  );
}
