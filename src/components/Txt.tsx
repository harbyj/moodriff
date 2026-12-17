import { Text, type TextProps, type TextStyle } from 'react-native';

import { color, font } from '@/theme/tokens';

type Variant = 'body' | 'ui' | 'title' | 'display' | 'mono';

const base: Record<Variant, TextStyle> = {
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.ash },
  ui: { fontFamily: font.bold, fontSize: 14, color: color.paper },
  title: { fontFamily: font.heavy, fontSize: 30, letterSpacing: -0.9, color: color.paper },
  display: { fontFamily: font.black, fontSize: 60, letterSpacing: -2.4, color: color.paper },
  mono: { fontFamily: font.mono, fontSize: 10, letterSpacing: 1, color: color.smoke },
};

export function Txt({ v = 'ui', style, ...rest }: TextProps & { v?: Variant }) {
  return <Text allowFontScaling={false} {...rest} style={[base[v], style]} />;
}

/** Uppercase timecode / role / city label in JetBrains Mono. */
export function Mono({
  children,
  c = color.smoke,
  size = 10,
  style,
  ...rest
}: TextProps & { c?: string; size?: number }) {
  return (
    <Txt v="mono" {...rest} style={[{ color: c, fontSize: size, letterSpacing: size * 0.1 }, style]}>
      {typeof children === 'string' ? children.toUpperCase() : children}
    </Txt>
  );
}
