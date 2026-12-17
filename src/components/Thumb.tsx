import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { stillOf } from '@/data/stills';
import type { Link } from '@/data/types';
import { MediaView } from './Media';

/** A link's poster frame: a real still image when we have one, else a paused frame. */
export function Thumb({ link, style, still = 0.5 }: { link: Link; style?: StyleProp<ViewStyle>; still?: number }) {
  const src = stillOf(link);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: link.tone }, style]}>
      {src ? (
        <Image source={src} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={120} />
      ) : (
        <MediaView media={link.media} still={still} grain={0} playing={false} />
      )}
    </View>
  );
}
