import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { PEOPLE } from '@/data/mock';
import type { Link } from '@/data/types';
import { localTime } from '@/lib/cities';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { MediaView } from './Media';
import { reduced } from '@/lib/motion';
import { Mono } from './Txt';

/**
 * Plays one link at a time, and turns each cut into a whip-pan that follows
 * the cup: it leaves the old frame on the right and enters the new one on
 * the left, so the cup flies city to city without a visible cut.
 */
export function ClipStage({ link, index, progress, playing, whip = true }: { link: Link; index: number; progress: SharedValue<number>; playing: boolean; whip?: boolean }) {
  const color = useColors();
  const { width } = useWindowDimensions();
  const [prev, setPrev] = useState<{ link: Link; dir: 1 | -1 } | null>(null);
  const last = useRef<{ link: Link; index: number } | null>(null);
  const t = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const before = last.current;
    last.current = { link, index };
    if (!before || before.link.id === link.id) return;
    if (!whip || reduced()) {
      // Arrived by a finger slide (or reduce motion): no second transition.
      setPrev(null);
      t.setValue(1);
      return;
    }
    const dir: 1 | -1 = index >= before.index ? 1 : -1;
    setPrev({ link: before.link, dir });
    t.setValue(0);
    const a = Animated.timing(t, { toValue: 1, duration: 480, easing: Easing.bezier(0.65, 0, 0.25, 1), useNativeDriver: true });
    a.start(({ finished }) => finished && setPrev(null));
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, index, t]);

  const d = prev?.dir ?? 1;
  const out = { transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, -width * d] }) }] };
  const inn = prev ? { transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [width * d, 0] }) }] } : null;
  const streak = { opacity: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.55, 0] }) };
  const stamp = {
    opacity: t.interpolate({ inputRange: [0, 0.35, 0.75, 1], outputRange: [0, 1, 1, 0] }),
    transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [24 * d, -24 * d] }) }],
  };
  const p = PEOPLE[link.author];

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {prev ? (
        <Animated.View style={[StyleSheet.absoluteFill, out]}>
          <MediaView media={prev.link.media} still={1} playing={false} />
        </Animated.View>
      ) : null}
      <Animated.View style={[StyleSheet.absoluteFill, inn]}>
        <MediaView key={link.id} media={link.media} progress={progress} playing={playing} />
      </Animated.View>
      {prev ? (
        <>
          {/* Motion streaks while the camera whips */}
          <Animated.View style={[StyleSheet.absoluteFill, streak, { pointerEvents: 'none' }]}>
            {[0.18, 0.34, 0.47, 0.61, 0.78].map((y, k) => (
              <View key={k} style={{ position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, height: 2 + (k % 2) * 3, backgroundColor: color.t(0.25) }} />
            ))}
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', alignSelf: 'center', top: '38%', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(21,20,25,0.6)', pointerEvents: 'none' }, stamp]}>
            <Mono c={color.paper} size={12}>{`${localTime(p.city, link.createdAt)} · ${p.city}`}</Mono>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}
