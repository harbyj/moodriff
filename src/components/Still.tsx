import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { stillById } from '@/data/stills';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** A poster frame by still id (clip frames in assets/stills), with a plain fallback. */
export function Still({ id, style, blur }: { id: string; style?: StyleProp<ViewStyle>; blur?: number }) {
  const color = useColors();
  const src = stillById(id);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: color.panel }, style]}>
      {src ? <Image source={src} blurRadius={blur} style={{ position: 'absolute', inset: 0 }} contentFit="cover" transition={150} /> : null}
    </View>
  );
}
