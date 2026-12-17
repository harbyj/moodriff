import { Image, StyleSheet } from 'react-native';

const grain = require('@/assets/images/grain.png');

/** Film grain over footage. A tiled noise texture, cheap to draw. */
export function Grain({ opacity = 0.16 }: { opacity?: number }) {
  return (
    <Image
      pointerEvents="none"
      source={grain}
      resizeMode="repeat"
      style={[StyleSheet.absoluteFill, { opacity, width: '100%', height: '100%' }]}
    />
  );
}
