import { Image } from 'expo-image';
import { View } from 'react-native';

import { PEOPLE } from '@/data/mock';
import { faceOf } from '@/data/stills';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { useExtras } from '@/lib/extras';
import { LinkMark } from './Brand';
import { Txt } from './Txt';

/** A person's picture: your own photo if you set one, otherwise a frame of their footage. */
export function Avatar({ id, size = 42, ring, preview }: { id: string; size?: number; ring?: boolean; /** Show this photo instead (unsaved edits); null shows none. */ preview?: string | null }) {
  const color = useColors();
  const p = PEOPLE[id];
  const you = id === 'you';
  const saved = useExtras().profile.photo;
  const photo = preview === undefined ? saved : preview ?? undefined;
  const face = you ? undefined : faceOf(id);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: you && photo ? color.panel : you ? color.red : p?.tone ?? color.panel,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 2 : 1,
        borderColor: ring ? color.onRed : color.w(0.12),
      }}>
      {you && photo ? (
        <Image source={{ uri: photo }} style={{ width: size, height: size }} contentFit="cover" transition={180} />
      ) : you ? (
        <LinkMark width={size * 0.56} first={color.paper} second={color.ink} tail={false} />
      ) : face ? (
        <Image source={face} style={{ width: size, height: size }} contentFit="cover" contentPosition={{ top: '30%' }} />
      ) : (
        <Txt style={{ fontFamily: font.heavy, fontSize: size * 0.4, color: color.paper }}>{(p?.name ?? '?')[0]}</Txt>
      )}
    </View>
  );
}
