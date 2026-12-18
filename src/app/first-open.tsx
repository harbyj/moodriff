import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { LinkMark, Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { Glass, GlassChip } from '@/components/Glass';
import { ClipStage } from '@/components/ClipStage';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import { useChainClock } from '@/lib/useChainClock';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

/** First open: a chain is already playing. No account until you want to join in. */
function FirstOpenScreen() {
  const color = useColors();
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
      <ClipStage link={cur} index={player.index} progress={player.local} playing />
      <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0.85)', 'rgba(21,20,25,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 160 }} />
      <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0)', color.ink]} locations={[0, 0.7]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 360 }} />

      {/* Tap zones: back / forward a link */}
      <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
        <Press accessibilityLabel="Previous link" hapticOn={null} scaleTo={1} style={{ flex: 1 }} onPress={() => player.seek(player.index - 1)} />
        <Press accessibilityLabel="Next link" hapticOn={null} scaleTo={1} style={{ flex: 2 }} onPress={() => player.seek((player.index + 1) % path.length)} />
      </View>

      <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 6, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ height: 48, justifyContent: 'center' }}>
          <Wordmark size={28} />
        </View>
      </View>
      <View pointerEvents="none" accessibilityLabel={`Link ${player.index + 1} of ${chain.length} playing`} style={{ position: 'absolute', top: insets.top + 64, left: 24, right: 24, flexDirection: 'row', gap: 3 }}>
        {Array.from({ length: chain.length }).map((_, k) =>
          k < path.length ? (
            <Segment key={k} k={k} index={player.index} local={player.local} />
          ) : (
            <View key={k} style={{ flex: 1, height: 3, borderRadius: 2, borderWidth: k === path.length ? 1 : 0, borderStyle: 'dashed', borderColor: color.red, backgroundColor: k === path.length ? 'transparent' : color.t(0.12) }} />
          ),
        )}
      </View>

      <Appear key={cur.id} y={16} duration={380} pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, top: '44%', gap: 6 }}>
        <GlassChip style={{ alignSelf: 'flex-start' }}>
          <Mono c={color.paper} size={8}>{`${chain.title} · LINK ${pad2(player.index + 1)} OF ${pad2(chain.length)}`}</Mono>
        </GlassChip>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 52, lineHeight: 54, letterSpacing: -2 }}>{person.name}</Txt><Verified id={person.id} size={30} /></View>
        <Mono c={color.ash}>{player.index === 0 ? `${person.city} · STARTED THIS CHAIN` : `${person.city} · CAUGHT IT FROM ${PEOPLE[path[player.index - 1].author].name}`}</Mono>
      </Appear>

      {hint ? (
        <Appear
          y={360}
          delay={900}
          spring
          style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 12 }}>
          <Glass radius={32} intensity={50} style={{ paddingTop: 22, paddingHorizontal: 20, paddingBottom: 20, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <LinkMark width={40} tail={false} />
              <LinkMark width={40} tail={false} />
              <View style={{ width: 40, height: 21, marginLeft: 2, borderRadius: 10, borderWidth: 2.5, borderStyle: 'dashed', borderColor: color.red }} />
            </View>
            <Txt style={{ fontFamily: font.black, fontSize: 28, letterSpacing: -0.9 }}>This is a chain</Txt>
            <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: color.t(0.82) }}>
              Everyone adds a few seconds, then passes it on. Watch as long as you like. No account needed.
            </Txt>
            <Button tone="paper" height={52} style={{ marginTop: 6 }} label="Got it, keep watching" onPress={() => setHint(false)} />
          </Glass>
        </Appear>
      ) : (
        <Appear duration={250} style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12, gap: 12 }}>
          <Button chain label={`Join to catch link ${next}`} onPress={join} />
          <Press accessibilityRole="button" onPress={() => setHint(true)} style={{ alignSelf: 'center' }}>
            <Glass radius={20} style={{ height: 40, paddingHorizontal: 16, justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 14 }}>What’s a chain?</Txt>
            </Glass>
          </Press>
        </Appear>
      )}
    </View>
  );
}

function Segment({ k, index, local }: { k: number; index: number; local: { value: number } }) {
  const color = useColors();
  const fill = useAnimatedStyle(() => ({ width: `${k < index ? 100 : k > index ? 0 : Math.min(100, Math.max(0, local.value * 100))}%` }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: color.t(0.3), overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: color.paper }, fill]} />
    </View>
  );
}

/** Always dark: this screen sits on footage. */
export default function FirstOpen() {
  return (
    <Dark>
      <FirstOpenScreen />
    </Dark>
  );
}
