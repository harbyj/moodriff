import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { LinkMark, Seam, Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { IconChat, IconChevron, IconCut, IconFastForward, IconMenu, IconPhoto, IconPlay } from '@/components/Icons';
import { ProfileView } from '@/components/Profile';
import { MediaView } from '@/components/Media';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Activity, Chain, Link } from '@/data/types';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';

/** Coming back: what happened to the links you passed on. */
export default function You() {
  const snap = useSnapshot();
  const repo = useRepo();
  const ui = useUI();
  const insets = useSafeAreaInsets();
  useFocusEffect(
    useCallback(() => {
      const t = setTimeout(() => repo.markActivityRead(), 1500);
      return () => clearTimeout(t);
    }, [repo]),
  );

  const cup = snap.chains.find((c) => c.id === 'red-cup')!;
  const mine = cup.links.find((l) => l.author === 'you');
  const path = mine ? pathOf(cup, mine.id) : pathOf(cup);
  const handoff = cup.handoffs.find((h) => h.to === 'you');
  const chatUnread = snap.conversations.some((c) => c.unread > 0);
  const passedTo = ui.lastPassed?.chainId === cup.id ? PEOPLE[ui.lastPassed.to] : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: 32 }}>
        <View style={{ height: 44, marginRight: -12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Wordmark size={24} />
          <View style={{ flexDirection: 'row' }}>
            <Press
              accessibilityLabel={chatUnread ? 'Chats, new messages' : 'Chats'}
              onPress={() => router.push('/inbox')}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <IconChat c={color.paper} />
              {chatUnread ? (
                <View style={{ position: 'absolute', top: 10, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} />
              ) : null}
            </Press>
            <Press
              accessibilityLabel="Settings"
              onPress={() => toast('Settings come with accounts')}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <IconMenu c={color.paper} />
            </Press>
          </View>
        </View>
        <View style={{ marginTop: 14 }}>
          <ProfileView
            id="you"
            first={{
              label: 'Activity',
              node: (
                <>
                  <Txt style={{ marginTop: 6, fontFamily: font.heavy, fontSize: 24, letterSpacing: -0.7 }}>
                    {snap.story === 'waiting' && !mine ? 'Your turn' : 'While you were away'}
                  </Txt>

                  <View style={{ marginTop: 14 }}>
                    {!mine && handoff ? (
                      <Hero
                        chain={cup}
                        path={pathOf(cup)}
                        focus={pathOf(cup).length - 1}
                        kicker={`FROM ${PEOPLE.sam.name} · ${PEOPLE.sam.city} · 19H LEFT`}
                        title="Sam passed you the red cup"
                        cta="Catch link 04"
                        red
                        onPress={() => router.push({ pathname: '/camera', params: { chainId: cup.id, parentId: cup.cut[cup.cut.length - 1] } })}
                      />
                    ) : snap.story === 'waiting' ? (
                      <Hero
                        chain={cup}
                        path={path}
                        focus={path.length - 1}
                        kicker={`LINK ${pad2(path.length)} · WAITING ON ${passedTo?.name ?? 'A FRIEND'}`}
                        title={`${passedTo?.name ?? 'Your friend'} has your link`}
                        cta="Watch your link"
                        onPress={() => {
                          uiStore.setVia(cup.id, undefined);
                          router.navigate('/');
                        }}
                      />
                    ) : snap.story === 'caught' ? (
                      <Hero
                        chain={cup}
                        path={path}
                        focus={path.length - 1}
                        kicker={`LINK ${pad2(path.length)} · ${PEOPLE[path[path.length - 1].author].city} · 2H AGO`}
                        title={`${PEOPLE[path[path.length - 1].author].name} caught your link`}
                        cta="Watch from your link"
                        onPress={() => {
                          uiStore.setVia(cup.id, undefined);
                          router.navigate('/');
                        }}
                      />
                    ) : (
                      <Hero
                        chain={cup}
                        path={path}
                        focus={path.length - 1}
                        kicker="FINISHED · 8 LINKS · 8 CITIES"
                        title="The red cup made it round the world"
                        cta="Roll the credits"
                        onPress={() => router.push({ pathname: '/wrapped', params: { id: cup.id } })}
                      />
                    )}
                  </View>

                  {mine && snap.story !== 'finished' ? (
                    <Press
                      accessibilityRole="button"
                      onPress={() => repo.advanceStory()}
                      style={{
                        marginTop: 12,
                        alignSelf: 'flex-start',
                        height: 34,
                        paddingHorizontal: 12,
                        borderRadius: 17,
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: color.rule,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      }}>
                      <IconFastForward size={12} c={color.ash} />
                      <Mono c={color.ash} size={9}>
                        {snap.story === 'waiting' ? 'PROTOTYPE · SKIP AHEAD 2 HOURS' : 'PROTOTYPE · SKIP TO THE END'}
                      </Mono>
                    </Press>
                  ) : null}

                  <View style={{ marginTop: 18 }}>
                    {snap.activity
                      .filter((a) => a.kind !== 'caught' && !(a.kind === 'open' && !handoff))
                      .map((a, k) => (
                        <Appear key={a.id} y={10} delay={k * 60}>
                          <Row a={a} />
                        </Appear>
                      ))}
                    {snap.activity.some((a) => a.kind === 'daily') ? null : (
                      <Row
                        a={{
                          id: 'daily',
                          kind: 'daily',
                          title: `Today: ${snap.collection.prompt.toLowerCase()}`,
                          meta: `${snap.collection.total.toLocaleString('en-US')} PHOTOS · CLOSES TONIGHT`,
                          at: 0,
                          unread: false,
                        }}
                      />
                    )}
                  </View>
                </>
              ),
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Hero({
  chain,
  path,
  focus,
  kicker,
  title,
  cta,
  red,
  onPress,
}: {
  chain: Chain;
  path: Link[];
  focus: number;
  kicker: string;
  title: string;
  cta: string;
  red?: boolean;
  onPress: () => void;
}) {
  const l = path[focus];
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${cta}`}
      onPress={onPress}
      scaleTo={0.985}
      style={{ height: 380, borderRadius: 18, overflow: 'hidden', backgroundColor: '#2B2630' }}>
      {l ? <MediaView media={l.media} still={0.5} /> : null}
      <LinearGradient
        colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.96)']}
        locations={[0, 0.7]}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 240 }}
      />
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16, gap: 6 }}>
        <Mono c={color.blush} size={9}>
          {kicker}
        </Mono>
        <Txt style={{ fontFamily: font.heavy, fontSize: 30, lineHeight: 32, letterSpacing: -1 }}>{title}</Txt>
        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', height: 26 }}>
          {path.map((p, k) => (
            <View key={p.id} style={{ flexDirection: 'row' }}>
              {k > 0 ? <Seam /> : null}
              <View
                style={{
                  width: p.author === 'you' ? 36 : 30,
                  height: 26,
                  borderRadius: 4,
                  backgroundColor: p.author === 'you' ? color.red : p.tone,
                  borderWidth: k === focus && p.author !== 'you' ? 2 : 0,
                  borderColor: color.paper,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                {p.author === 'you' ? <Txt style={{ fontFamily: font.heavy, fontSize: 9, color: color.ink }}>You</Txt> : null}
              </View>
            </View>
          ))}
          {path.length < chain.length ? (
            <>
              <Seam />
              <View style={{ width: 34, height: 26, borderRadius: 4, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
            </>
          ) : null}
        </View>
        <View pointerEvents="none" style={{ marginTop: 8 }}>
          {red ? <Button chain height={44} label={cta} /> : <Button tone="paper" height={44} icon={<IconPlay size={12} c={color.ink} />} label={cta} />}
        </View>
      </View>
    </Press>
  );
}

function Row({ a }: { a: Activity }) {
  const icon =
    a.kind === 'cut' ? (
      <IconCut c={color.blush} />
    ) : a.kind === 'daily' ? (
      <IconPhoto c={color.ash} />
    ) : (
      <LinkMark width={22} first={color.paper} second={color.red} tail={false} />
    );
  const go = () => {
    if (a.kind === 'daily') router.push('/daily');
    else if (a.kind === 'finished' && a.chainId) router.push({ pathname: '/wrapped', params: { id: a.chainId } });
    else if (a.kind === 'cut' && a.chainId) router.push({ pathname: '/takes', params: { chainId: a.chainId, after: '1' } });
    else router.navigate('/');
  };
  return (
    <Press
      accessibilityRole="button"
      onPress={go}
      scaleTo={0.985}
      style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: color.panel, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontFamily: font.semibold, fontSize: 14, lineHeight: 19 }}>{a.title}</Txt>
        <Mono size={9}>{a.meta}</Mono>
      </View>
      {a.unread ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} /> : null}
      <IconChevron c={color.smoke} />
    </Press>
  );
}
