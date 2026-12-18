import Svg, { Path } from 'react-native-svg';

import { PEOPLE } from '@/data/mock';
import { useExtras } from '@/lib/extras';
import { useColors } from '@/theme/colors';

// A ten-scallop seal: soft bumps, like the links' rounded ends.
const SEAL =
  'M12 2.4Q15.89 0.02 17.64 4.23Q22.19 4.59 21.13 9.03Q24.6 12 21.13 14.97Q22.19 19.41 17.64 19.77Q15.89 23.98 12 21.6Q8.11 23.98 6.36 19.77Q1.81 19.41 2.87 14.97Q-0.6 12 2.87 9.03Q1.81 4.59 6.36 4.23Q8.11 0.02 12 2.4Z';

/** The verified seal on its own. */
export function Seal({ size = 16, fill, tick, style }: { size?: number; fill?: string; tick?: string; style?: object }) {
  const color = useColors();
  return (
    <Svg width={size} height={size} viewBox="-1 -1 26 26" style={style} accessibilityLabel="Verified">
      <Path d={SEAL} fill={fill ?? color.red} stroke={fill ?? color.red} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M7.9 12.3l2.7 2.7 5.6-5.8" fill="none" stroke={tick ?? '#FFFFFF'} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** True when this person carries the seal. Your own depends on your request. */
export function useVerified(id?: string) {
  const ex = useExtras();
  if (!id) return false;
  return id === 'you' ? ex.verify === 'verified' : !!PEOPLE[id]?.verified;
}

/** The seal next to a name, or nothing if they're not verified. */
export function Verified({ id, size = 15, style }: { id?: string; size?: number; style?: object }) {
  const on = useVerified(id);
  if (!on) return null;
  return <Seal size={size} style={style} />;
}
