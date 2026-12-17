import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, SlideInDown, SlideOutDown, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkMark, Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { MediaView } from '@/components/Media';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import { useChainClock } from '@/lib/useChainClock';
import { color, font } from '@/theme/tokens';

/** First open: a chain is already playing. No account until you want to join in. */
export default function FirstOpen() {
  const snap = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const chain = snap.chains.find((c) => c.id === 'red-cup')!;
  const path = useMemo(() => pathOf(chain), [chain]);
  const [hint, setHint] = useState(true);
  const player = useChainClock(path, { active: true, onEnd: () => player.restart() });
  const cur = player.current;
  const person = PEOPLE[cur.author];
  const next = pad2(path.length + 1);

  const join = () => {
    repo.finishOnboarding(true);
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <MediaView key={cur.id} media={cur.media} progress={player.local} />
      <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0.85)', 'rgba(21,20,25,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 160 }} />
      <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0)', color.ink]} locations={[0, 0.7]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360 }} />

      {/* Tap zones: back / forward a link */}
      <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
        <Press accessibilityLabel="Previous link" hapticOn={null} scaleTo={1} style={{ flex: 1 }} onPress={() => player.seek(player.index - 1)} />
        <Press accessibilityLabel="Next link" hapticOn={null} scaleTo={1} style={{ flex: 2 }} onPress={() => player.seek((player.index + 1) % path.length)} />
      </View>

      <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 10, left: 0, right: 0, alignItems: 'center' }}>
        <Wordmark size={28} />
      </View>
      <View pointerEvents="none" accessibilityLabel={`Link ${player.index + 1} of ${chain.length} playing`} style={{ position: 'absolute', top: insets.top + 56, left: 20, right: 20, flexDirection: 'row', gap: 3 }}>
        {Array.from({ length: chain.length }).map((_, k) =>
          k < path.length ? (
            <Segment key={k} k={k} index={player.index} local={player.local} />
          ) : (
            <View key={k} style={{ flex: 1, height: 3, borderRadius: 2, borderWidth: k === path.length ? 1 : 0, borderStyle: 'dashed', borderColor: color.red, backgroundColor: k === path.length ? 'transparent' : 'rgba(247,247,248,0.12)' }} />
          ),
        )}
      </View>

      <Animated.View key={cur.id} entering={FadeInDown.duration(380)} pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, top: '44%', gap: 6 }}>
        <Mono c={color.blush}>{`${chain.title} · LINK ${pad2(player.index + 1)} OF ${pad2(chain.length)}`}</Mono>
        <Txt style={{ fontFamily: font.heavy, fontSize: 48, lineHeight: 50, letterSpacing: -1.9 }}>{person.name}</Txt>
        <Mono c={color.ash}>{player.index === 0 ? `${person.city} · STARTED THIS CHAIN` : `${person.city} · CAUGHT IT FROM ${PEOPLE[path[player.index - 1].author].name}`}</Mono>
      </Animated.View>

      {hint ? (
        <Animated.View
          entering={SlideInDown.delay(900).springify().damping(18)}
          exiting={SlideOutDown.duration(220)}
          accessibilityRole="alert"
          style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 12, paddingTop: 22, paddingHorizontal: 20, paddingBottom: 20, borderRadius: 22, backgroundColor: color.paper, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <LinkMark width={40} first={color.ink} tail={false} />
            <LinkMark width={40} first={color.ink} tail={false} />
            <View style={{ width: 40, height: 21, marginLeft: 2, borderRadius: 10, borderWidth: 2.5, borderStyle: 'dashed', borderColor: color.red }} />
          </View>
          <Txt style={{ fontFamily: font.heavy, fontSize: 26, letterSpacing: -0.8, color: color.ink }}>This is a chain</Txt>
          <Txt style={{ fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: '#3A3940' }}>
            Everyone adds a few seconds, then passes it on. Watch as long as you like. No account needed.
          </Txt>
          <Button tone="ink" height={50} style={{ marginTop: 6 }} label="Got it, keep watching" onPress={() => setHint(false)} />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut} style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12, gap: 12 }}>
          <Button chain label={`Join to catch link ${next}`} onPress={join} />
          <Press accessibilityRole="button" onPress={() => setHint(true)} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: font.semibold, fontSize: 14, color: color.ash }}>What’s a chain?</Txt>
          </Press>
        </Animated.View>
      )}
    </View>
  );
}

function Segment({ k, index, local }: { k: number; index: number; local: { value: number } }) {
  const fill = useAnimatedStyle(() => ({ width: `${k < index ? 100 : k > index ? 0 : Math.min(100, Math.max(0, local.value * 100))}%` }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(247,247,248,0.3)', overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: color.paper }, fill]} />
    </View>
  );
}
