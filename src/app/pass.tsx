import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { LinkMark, Seam } from '@/components/Brand';
import { Button, Radio, RoundButton } from '@/components/Buttons';
import { IconClock } from '@/components/Icons';
import { MediaView } from '@/components/Media';
import { haptic, Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { FRIENDS, PEOPLE } from '@/data/mock';
import { linkById, pad2, pathOf, timecode, useChain, useRepo } from '@/data/store';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';

/** Hand your link to one person. They get 24 hours, then it opens to everyone. */
export default function Pass() {
  const { chainId, linkId } = useLocalSearchParams<{ chainId: string; linkId: string }>();
  const chain = useChain(chainId);
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const [pick, setPick] = useState(FRIENDS[0]);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState('');
  const link = chain ? linkById(chain, linkId) : undefined;
  if (!chain || !link) return null;
  const path = pathOf(chain, link.id);
  const n = path.findIndex((l) => l.id === link.id) + 1;
  const total = path.reduce((a, l) => a + l.duration, 0);
  const name = PEOPLE[pick].name;
  const last = n >= chain.length;

  const send = () => {
    haptic.success();
    repo.passLink(chain.id, link.id, pick, note);
    uiStore.setPassed(chain.id, pick);
    setSent(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 140 }}>
        <View style={{ marginLeft: -8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton label="Back to camera" onPress={() => router.back()} />
          <Mono c={color.ash}>{`LINK ${pad2(n)} · ${link.duration.toFixed(1)}S`}</Mono>
        </View>
        <Txt style={{ marginTop: 12, fontFamily: font.heavy, fontSize: 34, letterSpacing: -1 }}>{last ? 'That’s the last link' : 'Pass it on'}</Txt>
        <Txt v="body" style={{ marginTop: 4 }}>{last ? 'The chain is complete. Everyone in it gets the credits.' : 'Your link is in. Pick one person to catch it next.'}</Txt>

        <View style={{ marginTop: 20, padding: 12, borderRadius: 14, backgroundColor: color.panel, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 64, height: 84, borderRadius: 8, overflow: 'hidden' }}>
            <MediaView media={link.media} still={0.5} grain={0.08} playing={false} />
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <Mono c={color.blush} size={9}>{chain.title}</Mono>
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 26, flexWrap: 'nowrap', overflow: 'hidden' }}>
              {path.slice(-4).map((l, k) => (
                <View key={l.id} style={{ flexDirection: 'row' }}>
                  {k > 0 ? <Seam /> : null}
                  <View style={{ width: 36, height: 26, borderRadius: 4, backgroundColor: l.author === 'you' ? color.red : l.tone, alignItems: 'center', justifyContent: 'center' }}>
                    {l.author === 'you' ? <Txt style={{ fontFamily: font.heavy, fontSize: 9, color: color.ink }}>You</Txt> : null}
                  </View>
                </View>
              ))}
            </View>
            <Mono size={9}>{`${n} OF ${chain.length} LINKS · ${timecode(total)}`}</Mono>
          </View>
        </View>

        {!last ? (
          <>
            <Mono style={{ marginTop: 26, marginBottom: 4 }}>YOUR PEOPLE</Mono>
            {FRIENDS.map((id) => {
              const p = PEOPLE[id];
              const on = pick === id;
              return (
                <Press
                  key={id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setPick(id)}
                  scaleTo={0.985}
                  style={{ height: 62, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
                  <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: p.tone, alignItems: 'center', justifyContent: 'center' }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 16 }}>{p.name[0]}</Txt>
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt style={{ fontFamily: font.bold, fontSize: 16 }}>{p.name}</Txt>
                    <Mono size={9}>{`${p.city} · ${p.meta ?? ''}`}</Mono>
                  </View>
                  <Radio on={on} />
                </Press>
              );
            })}
            <TextInput
              value={note}
              onChangeText={(t) => setNote(t.slice(0, 120))}
              placeholder={`Add a note for ${name} (optional)`}
              placeholderTextColor={color.smoke}
              selectionColor={color.red}
              style={{ marginTop: 18, height: 46, borderRadius: 23, backgroundColor: color.panel, color: color.paper, paddingHorizontal: 16, fontFamily: font.semibold, fontSize: 14 }}
            />
            <View style={{ marginTop: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: color.rule, flexDirection: 'row', gap: 12 }}>
              <IconClock c={color.blush} />
              <Txt v="body" style={{ flex: 1, fontSize: 13 }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 13 }}>{`${name} gets 24 hours.`}</Txt>
                {` If nobody catches it by then, link ${pad2(n + 1)} opens to everyone.`}
              </Txt>
            </View>
          </>
        ) : null}
      </ScrollView>

      {!sent ? (
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
          {last ? (
            <Button tone="paper" label="See the end credits" onPress={() => router.replace({ pathname: '/wrapped', params: { id: chain.id } })} />
          ) : (
            <Button chain label={`Pass to ${name}`} onPress={send} />
          )}
        </View>
      ) : (
        <PassedSheet name={name} bottom={insets.bottom} />
      )}
    </View>
  );
}

function PassedSheet({ name, bottom }: { name: string; bottom: number }) {
  const [left, setLeft] = useState(24 * 3600 - 2);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);
  // The two links swing together and lock.
  const swing = useSharedValue(-40);
  const lock = useSharedValue(0.6);
  useEffect(() => {
    swing.value = withDelay(180, withSpring(0, { damping: 9, stiffness: 140 }));
    lock.value = withDelay(180, withSpring(1, { damping: 10, stiffness: 160 }));
  }, [swing, lock]);
  const mark = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }, { scale: lock.value }] }));
  const hh = pad2(Math.floor(left / 3600));
  const mm = pad2(Math.floor((left % 3600) / 60));
  const ss = pad2(left % 60);
  return (
    <Appear
      y={320}
      spring
      to={1}
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 26, paddingHorizontal: 20, paddingBottom: bottom + 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: color.red, gap: 6 }}>
      <Animated.View style={[{ alignSelf: 'flex-start' }, mark]}>
        <LinkMark width={58} first={color.paper} second={color.ink} />
      </Animated.View>
      <Txt style={{ marginTop: 10, fontFamily: font.heavy, fontSize: 30, letterSpacing: -0.9, color: color.ink }}>{`Passed to ${name}`}</Txt>
      <Appear delay={250}>
        <Txt style={{ fontFamily: font.monoMedium, fontSize: 12, letterSpacing: 1, color: color.ink }}>{`${hh}:${mm}:${ss} LEFT TO CATCH IT`}</Txt>
      </Appear>
      <Button tone="ink" height={50} style={{ marginTop: 22 }} label="See what happens next" onPress={() => {
        router.dismissAll();
        router.navigate('/you');
      }} />
    </Appear>
  );
}
