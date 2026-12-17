import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import { faceOf, stillOf } from '@/data/stills';
import { localTime } from '@/lib/cities';
import type { Chain, Link } from '@/data/types';
import { saveToPhotos } from '@/lib/save';
import { toast, uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Appear } from './Appear';
import { Avatar } from './Avatar';
import { LinkMark, Seam } from './Brand';
import { Glass, GlassChip, Segmented } from './Glass';
import { IconGlobe } from './Icons';
import { Thumb } from './Thumb';
import { Press } from './Press';
import { Mono, Txt } from './Txt';

const fmt = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(0)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

/** A person's page: who they are, the links they've added, the chains they're in. */
export function ProfileView({ id, first, left, right }: { id: string; first?: { label: string; node: ReactNode }; left?: ReactNode; right?: ReactNode }) {
  const snap = useSnapshot();
  const repo = useRepo();
  const p = PEOPLE[id];
  const me = id === 'you';
  const links: { link: Link; chain: Chain }[] = snap.chains.flatMap((c) => c.links.filter((l) => l.author === id).map((link) => ({ link, chain: c })));
  links.sort((a, b) => b.link.createdAt - a.link.createdAt);
  const chains = snap.chains.filter((c) => c.starter === id || c.links.some((l) => l.author === id));
  const following = !!snap.follows[id];
  const followers = p.followers + (following ? 1 : 0);
  const tabs = [...(first ? [first.label] : []), 'Links', 'Chains'];
  const [tab, setTab] = useState(tabs[0]);

  const playLink = (chain: Chain, link: Link) => {
    uiStore.setVia(chain.id, chain.cut.includes(link.id) ? undefined : link.id);
    router.dismissAll();
    router.navigate('/');
  };

  const insets = useSafeAreaInsets();
  const hero = links[0]?.link;
  const heroStill = hero ? stillOf(hero) : faceOf(id);
  const cities = new Set(chains.flatMap((c) => c.links.map((l) => PEOPLE[l.author]?.city))).size;

  return (
    <View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 400, overflow: 'hidden' }}>
        {heroStill ? (
          <Image source={heroStill} blurRadius={28} style={{ position: 'absolute', left: -40, right: -40, top: -40, bottom: -40, opacity: 0.85 }} contentFit="cover" />
        ) : (
          <View style={{ position: 'absolute', inset: 0, backgroundColor: me ? '#3A1520' : p.tone }} />
        )}
        <LinearGradient colors={['rgba(21,20,25,0.15)', 'rgba(21,20,25,0.55)', color.ink]} locations={[0, 0.55, 0.98]} style={{ position: 'absolute', inset: 0 }} />
      </View>

      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 16, height: insets.top + 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {left ?? <View />}
        {right ?? <View />}
      </View>

      <View style={{ alignItems: 'center', paddingHorizontal: 24, marginTop: 6, gap: 8 }}>
        <View>
          <Avatar id={id} size={104} ring />
          <Glass radius={13} style={{ position: 'absolute', right: -14, bottom: 2, height: 26, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IconGlobe size={13} c={color.paper} />
            <Mono size={9} c={color.paper}>{localTime(p.city, Date.now())}</Mono>
          </Glass>
        </View>
        <Txt style={{ marginTop: 4, fontFamily: font.black, fontSize: 34, lineHeight: 36, letterSpacing: -1.1 }}>{p.name}</Txt>
        <Mono c="rgba(247,247,248,0.72)">{`@${p.handle} · ${p.city}`}</Mono>
        {p.bio ? <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: 'rgba(247,247,248,0.86)', textAlign: 'center' }}>{p.bio}</Txt> : null}
      </View>

      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ marginTop: 18, flexDirection: 'row', gap: 8 }}>
          {[
            ['FOLLOWERS', followers],
            ['CHAINS', chains.length],
            ['LINKS', links.length],
            ['CITIES', cities],
          ].map(([k, v]) => (
            <Glass key={k} radius={20} style={{ flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Txt style={{ fontFamily: font.black, fontSize: 19, letterSpacing: -0.4 }}>{fmt(v as number)}</Txt>
              <Mono size={7} c="rgba(247,247,248,0.62)">{k as string}</Mono>
            </Glass>
          ))}
        </View>

        <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
          {me ? (
            <>
              <Pill label="Edit profile" solid onPress={() => toast('Profile editing comes with accounts')} />
              <Pill label="Share profile" onPress={() => Share.share({ message: `Find me on moodriff: https://moodriff.app/@${p.handle}` })} />
            </>
          ) : (
            <>
              <Pill label={following ? 'Following' : 'Follow'} solid={!following} onPress={() => repo.toggleFollowPerson(id)} />
              <Pill label="Message" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: repo.openDM(id) } })} />
              <Press accessibilityRole="button" accessibilityLabel={`Pass ${p.name} a chain`} onPress={() => toast(`Catch a link, then throw it to ${p.name}`)}>
                <Glass radius={24} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <LinkMark width={26} first={color.paper} second={color.red} tail={false} />
                </Glass>
              </Press>
            </>
          )}
        </View>

        <View style={{ marginTop: 18 }}>
          <Segmented items={tabs.map((t) => ({ key: t, label: t }))} value={tab} onChange={setTab} height={42} />
        </View>

        <View style={{ marginTop: 14 }}>
          {first && tab === first.label ? first.node : null}
          {tab === 'Links' ? (
            links.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {links.map(({ link, chain }, k) => {
                  const n = pathOf(chain, link.id).findIndex((l) => l.id === link.id) + 1;
                  return (
                    <Appear key={link.id} y={10} delay={k * 50} style={{ width: '32.2%' }}>
                      <Press
                        accessibilityRole="button"
                        accessibilityLabel={`${chain.title}, link ${n}. Long press to save`}
                        onPress={() => playLink(chain, link)}
                        onLongPress={() => (link.media.type === 'video' ? saveToPhotos(link.media.uri, 'Your link is in Photos') : toast('Only your own recordings can be saved'))}
                        scaleTo={0.97}
                        style={{ aspectRatio: 3 / 4, borderRadius: 18, overflow: 'hidden', backgroundColor: color.panel }}>
                        <Thumb link={link} style={{ position: 'absolute', inset: 0 }} />
                        <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.85)']} locations={[0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
                        <View style={{ position: 'absolute', left: 8, right: 8, bottom: 8, gap: 2 }}>
                          <Mono c={color.paper} size={8}>{`LINK ${String(n).padStart(2, '0')}`}</Mono>
                          <Txt numberOfLines={1} style={{ fontFamily: font.heavy, fontSize: 11 }}>{chain.title}</Txt>
                        </View>
                      </Press>
                    </Appear>
                  );
                })}
              </View>
            ) : (
              <Empty text={me ? 'Catch a link and it shows up here.' : `${p.name} hasn’t added a link yet.`} />
            )
          ) : null}
          {tab === 'Chains' ? (
            chains.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {chains.map((c, k) => (
                  <ChainTile key={c.id} chain={c} who={id} big={k === 0} />
                ))}
              </View>
            ) : (
              <Empty text={me ? 'Start a chain with the red + below.' : 'No chains yet.'} />
            )
          ) : null}
        </View>
      </View>
    </View>
  );
}

function ChainTile({ chain, who, big }: { chain: Chain; who: string; big?: boolean }) {
  const path = pathOf(chain);
  const started = chain.starter === who;
  const done = path.length >= chain.length;
  const cover = path.find((l) => l.author === who) ?? path[0];
  return (
    <Appear y={12} style={{ width: big ? '100%' : '48.9%' }}>
      <Press
        accessibilityRole="button"
        scaleTo={0.985}
        onPress={() => {
          uiStore.setVia(chain.id, undefined);
          uiStore.focusChain(chain.id);
          router.dismissAll();
          router.navigate('/');
        }}
        style={{ height: big ? 160 : 210, borderRadius: 24, overflow: 'hidden', backgroundColor: color.panel }}>
        {cover ? <Thumb link={cover} style={{ position: 'absolute', inset: 0 }} /> : null}
        <LinearGradient
          colors={big ? ['rgba(21,20,25,0.9)', 'rgba(21,20,25,0.1)'] : ['rgba(21,20,25,0)', 'rgba(21,20,25,0.9)']}
          start={big ? { x: 0, y: 0 } : undefined}
          end={big ? { x: 1, y: 0 } : undefined}
          locations={big ? undefined : [0.35, 1]}
          style={{ position: 'absolute', inset: 0 }}
        />
        <GlassChip style={{ position: 'absolute', left: 12, top: 12 }}>
          <Mono size={8} c={color.paper}>{`${started ? 'STARTED' : 'JOINED'}${done ? ' · FINISHED' : ''}`}</Mono>
        </GlassChip>
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, gap: 8 }}>
          <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: big ? 22 : 16, lineHeight: big ? 24 : 18, letterSpacing: -0.4 }}>{chain.title}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {path.slice(0, big ? 8 : 4).map((l, k) => (
              <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                {k > 0 ? <Seam h={12} stroke="rgba(247,247,248,0.5)" /> : null}
                <Thumb link={l} style={{ width: big ? 22 : 18, height: big ? 28 : 24, borderRadius: 6, borderWidth: l.author === who ? 1.5 : 0, borderColor: color.paper }} />
              </View>
            ))}
            {!done ? (
              <>
                <Seam h={12} stroke="rgba(247,247,248,0.5)" />
                <View style={{ width: big ? 22 : 18, height: big ? 28 : 24, borderRadius: 6, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
              </>
            ) : null}
          </View>
        </View>
      </Press>
    </Appear>
  );
}

function Pill({ label, onPress, solid }: { label: string; onPress: () => void; solid?: boolean }) {
  const inner = <Txt style={{ fontFamily: font.black, fontSize: 15, color: solid ? color.ink : color.paper }}>{label}</Txt>;
  return (
    <Press accessibilityRole="button" onPress={onPress} style={{ flex: 1 }}>
      {solid ? (
        <View style={{ height: 48, borderRadius: 24, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>{inner}</View>
      ) : (
        <Glass radius={24} style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}>{inner}</Glass>
      )}
    </Press>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <Txt v="body">{text}</Txt>
    </View>
  );
}
