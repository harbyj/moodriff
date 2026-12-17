import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { CollectionPhoto } from '@/data/types';
import { Grain } from './Grain';

/** A photo in a collection. Stand-in art until real photos exist: the red thing, in that city's light. */
export function PhotoTile({ photo, variant = 0 }: { photo: CollectionPhoto; variant?: number }) {
  if (photo.uri) {
    return (
      <View style={StyleSheet.absoluteFill}>
        <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
        <Grain opacity={0.08} />
      </View>
    );
  }
  const R = '#E2283A';
  const kind = /torii/i.test(photo.caption) ? 'torii' : /bus/i.test(photo.caption) ? 'bus' : /taxi/i.test(photo.caption) ? 'taxi'
    : /neon/i.test(photo.caption) ? 'neon' : /tram/i.test(photo.caption) ? 'tram' : /mailbox/i.test(photo.caption) ? 'mailbox'
    : /lantern/i.test(photo.caption) ? 'lantern' : /lights|matatu/i.test(photo.caption) ? 'lights' : ['bus', 'lantern', 'neon'][variant % 3];
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={[photo.tone, '#121116']} style={StyleSheet.absoluteFill} />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 30 40" preserveAspectRatio="xMidYMid slice">
        <Rect x={0} y={31} width={30} height={9} fill="#000" opacity={0.28} />
        {kind === 'torii' && <Path d="M5 13.5 Q15 11.5 25 13.5 M7.5 17 H22.5 M10 13 V33 M20 13 V33" stroke={R} strokeWidth={2.2} fill="none" />}
        {kind === 'bus' && (
          <>
            <Rect x={4} y={15} width={22} height={15} rx={2} fill={R} />
            {[6, 11, 16, 21].map((x) => <Rect key={x} x={x} y={17} width={3.6} height={4} rx={0.6} fill="#1A1418" opacity={0.75} />)}
            <Rect x={4} y={24} width={22} height={0.8} fill="#FFD1D8" opacity={0.5} />
            <Circle cx={9} cy={30.5} r={1.8} fill="#0D0B0E" /><Circle cx={21} cy={30.5} r={1.8} fill="#0D0B0E" />
          </>
        )}
        {kind === 'taxi' && (
          <>
            <Path d="M4 28 L6 23 Q8 19 12 19 L19 19 Q22 19 24 23 L26 28 Z" fill={R} />
            <Path d="M9 23 L11 20.5 H18.5 L21 23 Z" fill="#1A1418" opacity={0.7} />
            <Rect x={13} y={17.4} width={4} height={1.6} rx={0.4} fill="#FFE6A8" />
            <Circle cx={9} cy={28.5} r={1.9} fill="#0D0B0E" /><Circle cx={21} cy={28.5} r={1.9} fill="#0D0B0E" />
          </>
        )}
        {kind === 'neon' && (
          <>
            <Circle cx={15} cy={18} r={7} fill="none" stroke={R} strokeWidth={3.5} opacity={0.25} />
            <Circle cx={15} cy={18} r={7} fill="none" stroke="#FF5C7A" strokeWidth={1.2} />
            <Path d="M11 18 Q13 15.5 15 18 T19 18" stroke="#FF5C7A" strokeWidth={1} fill="none" />
          </>
        )}
        {kind === 'tram' && (
          <>
            <Path d="M15 4 L15 13" stroke="#000" strokeOpacity={0.5} strokeWidth={0.5} />
            <Rect x={6} y={13} width={18} height={17} rx={3} fill={R} />
            <Rect x={8} y={15.5} width={14} height={5} rx={1} fill="#1A1418" opacity={0.7} />
            <Rect x={6} y={24} width={18} height={1.2} fill="#F3E6C8" opacity={0.7} />
          </>
        )}
        {kind === 'mailbox' && (
          <>
            <Path d="M10 31 V17 Q10 11 15 11 Q20 11 20 17 V31 Z" fill={R} />
            <Rect x={12} y={16} width={6} height={1.2} rx={0.6} fill="#1A1418" />
            <Path d="M9.5 16 Q10 10.5 15 10.5 Q20 10.5 20.5 16" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={1.2} fill="none" />
          </>
        )}
        {kind === 'lantern' && (
          <>
            <Circle cx={15} cy={19} r={10} fill={R} opacity={0.18} />
            <Path d="M15 4 V11" stroke="#000" strokeOpacity={0.5} strokeWidth={0.5} />
            <Rect x={12.5} y={10.5} width={5} height={1.6} fill="#3A2A12" />
            <Rect x={9.5} y={12} width={11} height={13} rx={5.5} fill={R} />
            <Path d="M12 12.5 Q11 18.5 12 24.5 M18 12.5 Q19 18.5 18 24.5" stroke="#8E1022" strokeWidth={0.6} fill="none" />
            <Rect x={12.5} y={25} width={5} height={1.6} fill="#3A2A12" />
          </>
        )}
        {kind === 'lights' && (
          <>
            {[[9, 24], [21, 24], [12, 26.5], [18, 26.5]].map(([x, y], i) => (
              <Circle key={i} cx={x} cy={y} r={i < 2 ? 3.2 : 1.4} fill={R} opacity={i < 2 ? 0.35 : 0.9} />
            ))}
            <Circle cx={9} cy={24} r={1.4} fill="#FF6B80" /><Circle cx={21} cy={24} r={1.4} fill="#FF6B80" />
            <Path d="M5 31 L25 31" stroke={R} strokeOpacity={0.4} strokeWidth={1.4} />
          </>
        )}
      </Svg>
      <Grain opacity={0.14} />
    </View>
  );
}
