// MoodRiff brand tokens. Matches the approved v4 brand designs.
const darkBase = {
  ink: '#151419',
  panel: '#1E1D23',
  rule: '#34333A',
  hairline: '#26252B',
  paper: '#F7F7F8',
  ash: '#B4B3BA',
  smoke: '#8C8B93',
  dim: '#6C6B73',
  // Electric Red is reserved for joining actions: catch, record, pass, add.
  red: '#FF245C',
  blush: '#FF7A98',
  hatchA: '#1E1D23',
  hatchB: '#18171C',
  /** Text and marks that sit on red or on footage: always light. */
  onRed: '#F7F7F8',
  /** Always-dark ink (the second link on a red tile, scrims). */
  night: '#151419',
};

const lightBase: typeof darkBase = {
  ink: '#F4F3F6',
  panel: '#FFFFFF',
  rule: '#D4D3DA',
  hairline: '#E6E5EB',
  paper: '#151419',
  ash: '#46454D',
  smoke: '#6E6D76',
  dim: '#9B9AA3',
  red: '#FF245C',
  blush: '#E3124B',
  hatchA: '#ECEBF0',
  hatchB: '#E3E2E8',
  onRed: '#F7F7F8',
  night: '#151419',
};

function build(base: typeof darkBase, dark: boolean) {
  return {
    ...base,
    dark,
    /** A wash for fills and borders: white on dark, ink on light. */
    w: (a: number) => (dark ? `rgba(255,255,255,${a})` : `rgba(21,20,25,${Math.min(1, a * 0.75)})`),
    /** Text at an alpha: paper on dark, ink on light. */
    t: (a: number) => (dark ? `rgba(247,247,248,${a})` : `rgba(21,20,25,${a})`),
    glass: {
      dark: dark ? 'rgba(28,27,33,0.36)' : 'rgba(255,255,255,0.55)',
      light: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.7)',
      solid: dark ? 'rgba(40,39,46,0.72)' : 'rgba(255,255,255,0.86)',
      chip: dark ? 'rgba(40,39,46,0.55)' : 'rgba(255,255,255,0.8)',
      edge: dark ? 'rgba(255,255,255,0.13)' : 'rgba(21,20,25,0.08)',
      edgeLight: dark ? 'rgba(255,255,255,0.22)' : 'rgba(21,20,25,0.1)',
      highlight: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)',
      tint: (dark ? 'dark' : 'light') as 'dark' | 'light',
    },
  };
}

export type Palette = ReturnType<typeof build>;
export const darkColors: Palette = build(darkBase, true);
export const lightColors: Palette = build(lightBase, false);

/** Static dark palette, for module-level styles. Components use useColors(). */
export const color = darkColors;

export const font = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  heavy: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

// Timeline scale: 17 px per second of footage (68 px per 4s ruler tick).
export const PX_PER_SECOND = 17;

export const ease = {
  // Snappy, film-editor feel: quick out, soft landing.
  out: [0.16, 1, 0.3, 1] as const,
};
