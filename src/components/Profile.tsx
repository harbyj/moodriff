import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Share, View } from 'react-native';

import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain, Link } from '@/data/types';
import { saveToPhotos } from '@/lib/save';
import { toast, uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Appear } from './Appear';
import { Avatar } from './Avatar';
import { Seam } from './Brand';
import { MediaView } from './Media';
import { Press } from './Press';
import { Mono, Txt } from './Txt';

const fmt = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(0)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

/** A person's page: who they are, the links they've added, the chains they're in. */
export function ProfileView({ id, first }: { id: string; first?: { label: string; node: ReactNode } }) {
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

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar id={id} size={84} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt style={{ fontFamily: font.heavy, fontSize: 32, lineHeight: 34, letterSpacing: -1 }}>{p.name}</Txt>
          <Mono c={color.ash}>{`@${p.handle} · ${p.city}`}</Mono>
        </View>
      </View>
      {p.bio ? <Txt v="body" style={{ marginTop: 14, color: color.paper, fontSize: 15 }}>{p.bio}</Txt> : null}

      <View style={{ marginTop: 18, flexDirection: 'row', justifyContent: 'space-between' }}>
        {[
          ['LINKS', links.length],
          ['CHAINS', chains.length],
          ['FOLLOWERS', followers],
          ['FOLLOWING', p.following + (me ? Object.values(snap.follows).filter(Boolean).length - 3 : 0)],
        ].map(([k, v]) => (
          <View key={k} style={{ gap: 2 }}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 22, letterSpacing: -0.5 }}>{fmt(v as number)}</Txt>
            <Mono size={8}>{k as string}</Mono>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 18, flexDirection: 'row', gap: 10 }}>
        {me ? (
          <>
            <Pill label="Edit profile" onPress={() => toast('Profile editing comes with accounts')} />
            <Pill label="Share profile" onPress={() => Share.share({ message: `Find me on moodriff: https://moodriff.app/@${p.handle}` })} />
          </>
        ) : (
          <>
            <Pill label={following ? 'Following' : 'Follow'} solid={!following} onPress={() => repo.toggleFollowPerson(id)} />
            <Pill label="Message" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: repo.openDM(id) } })} />
          </>
        )}
      </View>

      <View style={{ marginTop: 22, height: 40, padding: 3, borderRadius: 12, backgroundColor: color.panel, flexDirection: 'row', gap: 3 }}>
        {tabs.map((t) => (
          <Press key={t} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} onPress={() => setTab(t)} style={{ flex: 1, borderRadius: 9, backgroundColor: tab === t ? color.paper : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: font.bold, fontSize: 13, color: tab === t ? color.ink : color.ash }}>{t}</Txt>
          </Press>
        ))}
      </View>

      <View style={{ marginTop: 14 }}>
        {first && tab === first.label ? first.node : null}
        {tab === 'Links' ? (
          links.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {links.map(({ link, chain }, k) => {
                const n = pathOf(chain, link.id).findIndex((l) => l.id === link.id) + 1;
                return (
                  <Appear key={link.id} y={10} delay={k * 50} style={{ width: '31.9%' }}>
                    <Press
                      accessibilityRole="button"
                      accessibilityLabel={`${chain.title}, link ${n}. Long press to save`}
                      onPress={() => playLink(chain, link)}
                      onLongPress={() => (link.media.type === 'video' ? saveToPhotos(link.media.uri, 'Your link is in Photos') : toast('Only your own recordings can be saved'))}
                      scaleTo={0.97}
                      style={{ aspectRatio: 3 / 4, borderRadius: 8, overflow: 'hidden', backgroundColor: color.panel }}>
                      <MediaView media={link.media} still={0.5} grain={0.08} playing={false} />
                      <View style={{ position: 'absolute', left: 6, right: 6, bottom: 6, gap: 2 }}>
                        <Mono c={color.paper} size={8}>{`LINK ${String(n).padStart(2, '0')}`}</Mono>
                        <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 11 }}>{chain.title}</Txt>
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
            chains.map((c) => <ChainRow key={c.id} chain={c} who={id} />)
          ) : (
            <Empty text={me ? 'Start a chain with the red + below.' : 'No chains yet.'} />
          )
        ) : null}
      </View>
    </View>
  );
}

function ChainRow({ chain, who }: { chain: Chain; who: string }) {
  const path = pathOf(chain);
  const started = chain.starter === who;
  return (
    <Press
      accessibilityRole="button"
      scaleTo={0.985}
      onPress={() => {
        uiStore.setVia(chain.id, undefined);
        router.dismissAll();
        router.navigate('/');
      }}
      style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: color.hairline, gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Txt numberOfLines={1} style={{ flex: 1, fontFamily: font.heavy, fontSize: 17 }}>{chain.title}</Txt>
        <Mono c={started ? color.blush : color.smoke} size={9}>{started ? 'STARTED' : 'JOINED'}</Mono>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 20 }}>
        {path.map((l, k) => (
          <View key={l.id} style={{ flexDirection: 'row' }}>
            {k > 0 ? <Seam h={14} /> : null}
            <View style={{ width: 24, height: 20, borderRadius: 4, backgroundColor: l.author === 'you' ? color.red : l.tone, borderWidth: l.author === who && who !== 'you' ? 2 : 0, borderColor: color.paper }} />
          </View>
        ))}
        {path.length < chain.length ? (
          <>
            <Seam h={14} />
            <View style={{ width: 24, height: 20, borderRadius: 4, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
          </>
        ) : null}
      </View>
      <Mono size={9}>{`${chain.mood} · ${path.length} OF ${chain.length} LINKS${path.length >= chain.length ? ' · FINISHED' : ''}`}</Mono>
    </Press>
  );
}

function Pill({ label, onPress, solid }: { label: string; onPress: () => void; solid?: boolean }) {
  return (
    <Press accessibilityRole="button" onPress={onPress} style={{ flex: 1, height: 42, borderRadius: 21, backgroundColor: solid ? color.paper : 'transparent', borderWidth: solid ? 0 : 1, borderColor: color.rule, alignItems: 'center', justifyContent: 'center' }}>
      <Txt style={{ fontFamily: font.bold, fontSize: 14, color: solid ? color.ink : color.paper }}>{label}</Txt>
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
