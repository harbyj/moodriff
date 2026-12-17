import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { LinkMark } from '@/components/Brand';
import { Button, RoundButton } from '@/components/Buttons';
import { haptic, Press } from '@/components/Press';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { FRIENDS, PEOPLE } from '@/data/mock';
import { linkById, pad2, pathOf, useChain, useRepo } from '@/data/store';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const TOKEN_W = 112;
const TOKEN_H = 150;

/**
 * Pass it on by throwing it: flick your clip up toward a friend. Tapping a
 * friend and the button below work too.
 */
function PassScreen() {
  const color = useColors();
  const { chainId, linkId } = useLocalSearchParams<{ chainId: string; linkId: string }>();
  const chain = useChain(chainId);
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [pick, setPick] = useState(FRIENDS[0]);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState('');
  const [rowY, setRowY] = useState(0);
  const [tokenY, setTokenY] = useState(0);
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const hint = useRef(new Animated.Value(0)).current;
  const geo = useRef({ rowY: 0, tokenY: 0, width, sent: false });
  geo.current = { rowY, tokenY, width, sent };

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hint, { toValue: 1, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(hint, { toValue: 0, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hint]);

  const link = chain ? linkById(chain, linkId) : undefined;
  const centers = FRIENDS.map((_, i) => 20 + ((i + 0.5) * (width - 40)) / FRIENDS.length);

  const send = (to: string) => {
    if (!chain || !link || geo.current.sent) return;
    haptic.success();
    repo.passLink(chain.id, link.id, to, note);
    uiStore.setPassed(chain.id, to);
    setSent(true);
  };

  const throwTo = (i: number) => {
    const g = geo.current;
    const dx = centers[i] - g.width / 2;
    const dy = g.rowY + 32 - (g.tokenY + TOKEN_H / 2);
    setPick(FRIENDS[i]);
    haptic.heavy();
    Animated.parallel([
      Animated.timing(pos, { toValue: { x: dx, y: dy }, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(scale, { toValue: 0, duration: 260, useNativeDriver: false }),
    ]).start(() => send(FRIENDS[i]));
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !geo.current.sent,
      onMoveShouldSetPanResponder: (_, g) => !geo.current.sent && Math.abs(g.dy) + Math.abs(g.dx) > 4,
      onPanResponderGrant: () => {
        haptic.tap();
        Animated.spring(scale, { toValue: 1.06, useNativeDriver: false }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        const thrown = g.dy < -90 || g.vy < -0.6;
        if (thrown) {
          const w = geo.current.width;
          const x = w / 2 + g.dx + g.vx * 120;
          const cs = FRIENDS.map((_, i) => 20 + ((i + 0.5) * (w - 40)) / FRIENDS.length);
          let best = 0;
          cs.forEach((c, i) => {
            if (Math.abs(c - x) < Math.abs(cs[best] - x)) best = i;
          });
          throwTo(best);
        } else {
          Animated.parallel([
            Animated.spring(pos, { toValue: { x: 0, y: 0 }, damping: 14, stiffness: 180, useNativeDriver: false }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: false }),
          ]).start();
        }
      },
    }),
  ).current;

  if (!chain || !link) return null;
  const path = pathOf(chain, link.id);
  const n = path.findIndex((l) => l.id === link.id) + 1;
  const name = PEOPLE[pick].name;
  const last = n >= chain.length;

  return (
    <View style={{ flex: 1, backgroundColor: color.ink, paddingTop: insets.top + 6, paddingHorizontal: 20 }}>
      <View style={{ marginLeft: -8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <RoundButton label="Back to camera" onPress={() => router.back()} />
        <Mono c={color.ash}>{`LINK ${pad2(n)} · ${link.duration.toFixed(1)}S`}</Mono>
      </View>
      <Txt style={{ marginTop: 10, fontFamily: font.heavy, fontSize: 34, letterSpacing: -1 }}>{last ? 'That’s the last link' : 'Pass it on'}</Txt>
      <Txt v="body" style={{ marginTop: 4 }}>
        {last ? 'The chain is complete. Everyone in it gets the credits.' : 'Throw your clip to one person. They get 24 hours to catch it.'}
      </Txt>

      {!last ? (
        <>
          <View onLayout={(e) => setRowY(e.nativeEvent.layout.y)} style={{ marginTop: 22, marginHorizontal: -20, paddingHorizontal: 20, flexDirection: 'row' }}>
            {FRIENDS.map((id) => {
              const p = PEOPLE[id];
              const on = pick === id;
              return (
                <Press key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${p.name}, ${p.city}`} onPress={() => setPick(id)} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ padding: 3, borderRadius: 40, borderWidth: 2, borderColor: on ? color.paper : 'transparent' }}>
                    <Avatar id={id} size={58} />
                  </View>
                  <Txt style={{ fontFamily: font.bold, fontSize: 14, color: on ? color.paper : color.ash }}>{p.name}</Txt>
                  <Mono size={8} style={{ textAlign: 'center' }}>{p.city}</Mono>
                </Press>
              );
            })}
          </View>

          {/* Throw arena */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ alignItems: 'center', marginBottom: 14, opacity: hint.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }), transform: [{ translateY: hint.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}>
              <Mono c={color.blush}>↑ FLICK UP TO THROW</Mono>
            </Animated.View>
            <View onLayout={(e) => setTokenY(e.nativeEvent.layout.y)} style={{ width: TOKEN_W, height: TOKEN_H }}>
              <Animated.View
                {...responder.panHandlers}
                accessibilityLabel="Your clip. Drag up toward a friend to throw it"
                style={{ width: TOKEN_W, height: TOKEN_H, borderRadius: 14, overflow: 'hidden', borderWidth: 2, borderColor: color.red, transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale }] }}>
                <Thumb link={link} style={{ position: 'absolute', inset: 0 }} />
                <View style={{ position: 'absolute', left: 8, bottom: 8 }}>
                  <Mono c={color.paper} size={8}>{`LINK ${pad2(n)}`}</Mono>
                </View>
              </Animated.View>
            </View>
          </View>

          <TextInput
            value={note}
            onChangeText={(t) => setNote(t.slice(0, 120))}
            placeholder={`Add a note for ${name} (optional)`}
            placeholderTextColor={color.smoke}
            selectionColor={color.red}
            style={{ height: 50, borderRadius: 25, backgroundColor: color.w(0.07), borderWidth: 1, borderColor: color.w(0.1), color: color.paper, paddingHorizontal: 16, fontFamily: font.semibold, fontSize: 14 }}
          />
          <View style={{ marginTop: 12, marginBottom: insets.bottom + 12 }}>
            <Button chain label={`Pass to ${name}`} onPress={() => throwTo(FRIENDS.indexOf(pick))} />
          </View>
        </>
      ) : (
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: insets.bottom + 12 }}>
          <Button tone="paper" label="See the end credits" onPress={() => router.replace({ pathname: '/wrapped', params: { id: chain.id } })} />
        </View>
      )}

      {sent ? <PassedSheet name={name} title={chain.title} bottom={insets.bottom} /> : null}
    </View>
  );
}

function PassedSheet({ name, title, bottom }: { name: string; title: string; bottom: number }) {
  const color = useColors();
  const [left, setLeft] = useState(24 * 3600 - 2);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);
  const hh = pad2(Math.floor(left / 3600));
  const mm = pad2(Math.floor((left % 3600) / 60));
  const ss = pad2(left % 60);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(11,10,13,0.6)', justifyContent: 'flex-end' }}>
      <Appear y={420} spring style={{ paddingTop: 24, paddingHorizontal: 20, paddingBottom: bottom + 14, borderTopLeftRadius: 34, borderTopRightRadius: 34, backgroundColor: color.red, gap: 6 }}>
        <Appear scale={0.4} spring delay={180} style={{ alignSelf: 'flex-start' }}>
          <LinkMark width={58} first={color.onRed} second={color.night} />
        </Appear>
        <Txt style={{ marginTop: 10, fontFamily: font.black, fontSize: 32, letterSpacing: -1, color: color.ink }}>{`Passed to ${name}`}</Txt>

        {/* What lands on their phone: a lock-screen countdown */}
        <Appear y={20} delay={420} style={{ marginTop: 10, gap: 6 }}>
          <Mono c={color.ink} size={9}>{`ON ${name.toUpperCase()}’S LOCK SCREEN`}</Mono>
          <View style={{ borderRadius: 26, backgroundColor: 'rgba(21,20,25,0.88)', borderWidth: 1, borderColor: color.w(0.12), padding: 14, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
                <LinkMark width={22} first={color.onRed} second={color.night} tail={false} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt style={{ fontFamily: font.heavy, fontSize: 14 }}>{title}</Txt>
                <Txt style={{ fontFamily: font.regular, fontSize: 12, color: color.ash }}>{`From @${PEOPLE.you.handle} in ${PEOPLE.you.city}. It’s your turn.`}</Txt>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Txt style={{ fontFamily: font.monoMedium, fontSize: 26, letterSpacing: 1 }}>{`${hh}:${mm}:${ss}`}</Txt>
              <Mono c={color.blush} size={9}>LEFT TO CATCH IT</Mono>
            </View>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: color.rule, overflow: 'hidden' }}>
              <View style={{ width: `${(left / (24 * 3600)) * 100}%`, height: '100%', backgroundColor: color.red }} />
            </View>
          </View>
        </Appear>
        <Button
          tone="ink"
          height={50}
          style={{ marginTop: 18 }}
          label="See what happens next"
          onPress={() => {
            router.dismissAll();
            router.navigate('/you');
          }}
        />
      </Appear>
    </View>
  );
}

/** Always dark: this screen sits on footage. */
export default function Pass() {
  return (
    <Dark>
      <PassScreen />
    </Dark>
  );
}
