// MoodRiff brand tokens. Matches the approved v4 brand designs.
export const color = {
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
} as const;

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
