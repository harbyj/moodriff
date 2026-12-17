import { darkColors } from '@/theme/tokens';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, View } from 'react-native';

import { Appear } from '@/components/Appear';
import { LinkMark, Seam, Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { IconChevron, IconCut, IconFastForward, IconMenu, IconPhoto, IconPlay } from '@/components/Icons';
import { Glass, GlassButton, GlassChip } from '@/components/Glass';
import { useNavHeight } from '@/components/NavBar';
import { ProfileView } from '@/components/Profile';
import { Thumb } from '@/components/Thumb';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Activity, Chain, Link } from '@/data/types';
import { uiStore, useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

/** Coming back: what happened to the links you passed on. */
export default function You() {
  const color = useColors();
  const snap = useSnapshot();
  const repo = useRepo();
  const ui = useUI();
  const navH = useNavHeight();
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
  const passedTo = ui.lastPassed?.chainId === cup.id ? PEOPLE[ui.lastPassed.to] : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingBottom: navH + 28 }}>
        <View>
          <ProfileView
            id="you"
            left={
              <View style={{ height: 44, paddingLeft: 4, justifyContent: 'center' }}>
                <Wordmark size={25} />
              </View>
            }
            right={
              <GlassButton label="Settings" onPress={() => router.push('/settings')}>
                <IconMenu c={color.paper} />
              </GlassButton>
            }
            first={{
              label: 'Activity',
              node: (
                <>
                  <Txt style={{ marginTop: 4, marginLeft: 4, fontFamily: font.black, fontSize: 24, letterSpacing: -0.7 }}>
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
                        backgroundColor: color.w(0.07),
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

                  <View style={{ marginTop: 18, flexDirection: 'row', gap: 8 }}>
                    {[
                      { label: 'Saved', href: '/saved' },
                      { label: 'Drafts', href: '/drafts' },
                      { label: 'Capsules', href: '/capsules' },
                      { label: 'Circles', href: '/circles' },
                    ].map((q) => (
                      <Press key={q.href} accessibilityRole="button" onPress={() => router.push(q.href as never)} style={{ flex: 1 }}>
                        <Glass tone="solid" radius={18} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
                          <Txt style={{ fontFamily: font.heavy, fontSize: 13 }}>{q.label}</Txt>
                        </Glass>
                      </Press>
                    ))}
                  </View>
                  <Glass tone="solid" radius={24} style={{ marginTop: 12 }}>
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
                  </Glass>
                </>
              ),
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function HeroBody({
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
  const color = darkColors;
  const l = path[focus];
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${cta}`}
      onPress={onPress}
      scaleTo={0.985}
      style={{ height: 400, borderRadius: 30, overflow: 'hidden', backgroundColor: '#2B2630' }}>
      {l ? <Thumb link={l} style={{ position: 'absolute', inset: 0 }} /> : null}
      <LinearGradient
        colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.96)']}
        locations={[0, 0.7]}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 240 }}
      />
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16, gap: 6 }}>
        <GlassChip style={{ alignSelf: 'flex-start' }}>
          <Mono c={color.paper} size={8}>
            {kicker}
          </Mono>
        </GlassChip>
        <Txt style={{ marginTop: 2, fontFamily: font.black, fontSize: 30, lineHeight: 32, letterSpacing: -1 }}>{title}</Txt>
        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', height: 34 }}>
          {path.map((p, k) => (
            <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              {k > 0 ? <Seam h={14} stroke={color.t(0.5)} /> : null}
              <View style={{ width: 26, height: 34, borderRadius: 8, overflow: 'hidden', borderWidth: k === focus ? 2 : 0, borderColor: color.paper }}>
                <Thumb link={p} style={{ position: 'absolute', inset: 0 }} />
                {p.author === 'you' ? <View style={{ position: 'absolute', right: 3, top: 3, width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} /> : null}
              </View>
            </View>
          ))}
          {path.length < chain.length ? (
            <>
              <Seam h={14} stroke={color.t(0.5)} />
              <View style={{ width: 26, height: 34, borderRadius: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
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
  const color = useColors();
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
      style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: color.w(0.06) }}>
      <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: color.w(0.07), alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontFamily: font.semibold, fontSize: 14, lineHeight: 19 }}>{a.title}</Txt>
        <Mono size={9}>{a.meta}</Mono>
      </View>
      {a.unread ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} /> : null}
      <IconChevron c={color.smoke} />
    </Press>
  );
}

/** Sits on footage: always dark. */
function Hero(props: Parameters<typeof HeroBody>[0]) {
  return (
    <Dark>
      <HeroBody {...props} />
    </Dark>
  );
}
