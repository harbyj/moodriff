import { darkColors } from '@/theme/tokens';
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
import { Dark, useColors } from '@/theme/colors';
import { Appear } from './Appear';
import { Swap } from './Motion';
import { Avatar } from './Avatar';
import { LinkMark, Seam } from './Brand';
import { Glass, GlassChip, Segmented } from './Glass';
import { IconBolt, IconGlobe, IconPhoto, IconPlay, IconSend } from './Icons';
import { compactNum, viewsOf } from '@/data/views';
import { Verified, useVerified } from './Verified';
import { TextInput } from 'react-native';
import { extras, useExtras } from '@/lib/extras';
import { Thumb } from './Thumb';
import { Press } from './Press';
import { Mono, Txt } from './Txt';

const STATUS: Record<string, string> = {
  noor: 'Golden hour hunting',
  yuna: 'Pass me something soft',
  sam: 'On the roof again',
  priya: 'Third chai, still filming',
  kenji: 'Raining here, perfect',
  elif: 'Looking for endings',
  lucas: 'Walking the dog, catch me',
};

function badgesFor(id: string, chains: number, started: number, links: number) {
  return [
    { name: 'First catch', line: 'Added a link to someone’s chain', got: links > 0 },
    { name: 'Opener', line: 'Started a chain', got: started > 0 },
    { name: 'Globetrotter', line: 'In chains across 5+ cities', got: chains >= 2 },
    { name: 'Closer', line: 'Filmed the last link of a chain', got: id === 'elif' || id === 'kenji' },
    { name: 'Other take', line: 'A fork that got picked for The Cut', got: id === 'ada' || id === 'you' },
    { name: 'Night owl', line: 'Caught a link after midnight', got: id === 'kenji' || id === 'yuna' || id === 'you' },
  ];
}

const fmt = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(0)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

/** A person's page: who they are, the links they've added, the chains they're in. */
export function ProfileView({ id, first, left, right }: { id: string; first?: { label: string; node: ReactNode }; left?: ReactNode; right?: ReactNode }) {
  const color = useColors();
  const snap = useSnapshot();
  const repo = useRepo();
  const p = PEOPLE[id];
  const me = id === 'you';
  const links: { link: Link; chain: Chain }[] = snap.chains.flatMap((c) => c.links.filter((l) => l.author === id).map((link) => ({ link, chain: c })));
  links.sort((a, b) => b.link.createdAt - a.link.createdAt);
  const chains = snap.chains.filter((c) => c.starter === id || c.links.some((l) => l.author === id));
  const following = !!snap.follows[id];
  const followers = p.followers + (following ? 1 : 0);
  const ex = useExtras();
  const name = me ? ex.profile.name : p.name;
  const bio = me ? ex.profile.bio : p.bio;
  const status = me ? ex.profile.status : STATUS[id];
  const streak = me ? 6 : (p.followers % 23) + 1;
  const badges = badgesFor(id, chains.length, chains.filter((c) => c.starter === id).length, links.length);
  const book = ex.guestbook[id] ?? [];
  const [note, setNote] = useState('');
  const pinned = me ? snap.chains.find((c) => c.id === ex.profile.pinned) : snap.chains.find((c) => c.starter === id);
  const tabs = [...(first ? [first.label] : []), 'Space', 'Links', 'Chains'];
  const [tab, setTab] = useState(tabs[0]);

  const playLink = (chain: Chain, link: Link) => {
    uiStore.setVia(chain.id, chain.cut.includes(link.id) ? undefined : link.id);
    router.dismissAll();
    router.navigate('/');
  };

  const insets = useSafeAreaInsets();
  const coverChain = me ? snap.chains.find((c) => c.id === ex.profile.cover) : undefined;
  const hero = coverChain?.links.find((l) => l.author === 'you') ?? coverChain?.links[0] ?? links[0]?.link;
  const heroStill = hero ? stillOf(hero) : faceOf(id);
  const coverSrc = me && ex.profile.coverPhoto ? { uri: ex.profile.coverPhoto } : heroStill;
  const coverH = insets.top + 178;
  const verified = useVerified(id);
  const cities = new Set(chains.flatMap((c) => c.links.map((l) => PEOPLE[l.author]?.city))).size;

  return (
    <View>
      <View style={{ height: coverH, overflow: 'hidden', backgroundColor: me ? '#3A1520' : p.tone }}>
        {coverSrc ? <Image source={coverSrc} style={{ position: 'absolute', inset: 0 }} contentFit="cover" transition={200} /> : null}
        <LinearGradient colors={['rgba(0,0,0,0.38)', 'rgba(0,0,0,0)']} locations={[0, 0.5]} style={{ position: 'absolute', inset: 0 }} />
        <LinearGradient colors={['rgba(0,0,0,0)', color.ink]} locations={[0.62, 1]} style={{ position: 'absolute', inset: 0 }} />
        <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {left ?? <View />}
          {right ?? <View />}
        </View>
        {me ? (
          <Press accessibilityRole="button" accessibilityLabel="Change cover photo" onPress={() => router.push('/edit-profile')} style={{ position: 'absolute', right: 16, bottom: 18 }}>
            <Dark>
              <Glass radius={15} style={{ height: 30, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <IconPhoto size={14} c={darkColors.paper} />
                <Mono size={8} c={darkColors.paper}>COVER</Mono>
              </Glass>
            </Dark>
          </Press>
        ) : null}
      </View>

      <View style={{ alignItems: 'center', paddingHorizontal: 24, marginTop: -58, gap: 6 }}>
        <View>
          <View style={{ padding: 4, borderRadius: 60, backgroundColor: color.ink }}>
            <Avatar id={id} size={108} />
          </View>
          <Dark>
            <Glass radius={13} style={{ position: 'absolute', right: -16, bottom: 8, height: 26, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <IconGlobe size={13} c={darkColors.paper} />
              <Mono size={9} c={darkColors.paper}>{localTime(p.city, Date.now())}</Mono>
            </Glass>
          </Dark>
        </View>
        <View style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt style={{ fontFamily: font.black, fontSize: 34, lineHeight: 38, letterSpacing: -1.1 }}>{name}</Txt>
          <Press accessibilityRole="button" hapticOn={null} disabled={!verified} onPress={() => toast(me ? 'You’re verified. The seal shows next to your name everywhere' : `${p.name} is verified. MoodRiff checked it’s really them`)}>
            <Verified id={id} size={24} />
          </Press>
        </View>
        <Mono c={color.t(0.72)}>{`@${p.handle} · ${p.city}`}</Mono>
        {bio ? <Txt style={{ marginTop: 2, fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: color.t(0.86), textAlign: 'center' }}>{bio}</Txt> : null}
        {status ? (
          <GlassChip style={{ marginTop: 2, height: 28, borderRadius: 14 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#3DDC84' }} />
            <Txt style={{ fontFamily: font.bold, fontSize: 12 }}>{status}</Txt>
          </GlassChip>
        ) : null}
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
              <Mono size={7} c={color.t(0.62)}>{k as string}</Mono>
            </Glass>
          ))}
        </View>

        <View style={{ marginTop: 10, flexDirection: 'row', gap: 8 }}>
          {me ? (
            <>
              <Pill label="Edit profile" solid onPress={() => router.push('/edit-profile')} />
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

        <Swap k={tab} style={{ marginTop: 14 }}>
          {first && tab === first.label ? first.node : null}
          {tab === 'Space' ? (
            <View style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Glass tone="solid" radius={20} style={{ flex: 1, padding: 14, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <IconBolt size={16} c={color.blush} />
                    <Txt style={{ fontFamily: font.black, fontSize: 22 }}>{`${streak} ${streak === 1 ? 'day' : 'days'}`}</Txt>
                  </View>
                  <Mono size={8}>CATCH STREAK</Mono>
                </Glass>
                <Glass tone="solid" radius={20} style={{ flex: 1, padding: 14, gap: 4 }}>
                  <Txt style={{ fontFamily: font.black, fontSize: 22 }}>{fmt(Math.round(followers * 3.7 + links.length * 41))}</Txt>
                  <Mono size={8}>RIFFS RECEIVED</Mono>
                </Glass>
              </View>
              <View style={{ gap: 8 }}>
                <Mono size={9} style={{ marginLeft: 4 }}>BADGES</Mono>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {badges.map((b, bi) => (
                    <Appear key={b.name} y={10} scale={0.96} delay={bi * 45} style={{ width: '48.6%' }}>
                    <Glass tone="solid" radius={18} style={{ padding: 12, gap: 6, opacity: b.got ? 1 : 0.4 }}>
                      <LinkMark width={26} first={color.paper} second={b.got ? color.red : color.dim} tail={false} />
                      <Txt style={{ fontFamily: font.black, fontSize: 14 }}>{b.name}</Txt>
                      <Txt style={{ fontFamily: font.regular, fontSize: 11.5, lineHeight: 15, color: color.smoke }}>{b.line}</Txt>
                    </Glass>
                    </Appear>
                  ))}
                </View>
              </View>
              {pinned ? (
                <View style={{ gap: 8 }}>
                  <Mono size={9} style={{ marginLeft: 4 }}>PINNED</Mono>
                  <ChainTile chain={pinned} who={id} big />
                </View>
              ) : null}
              <View style={{ gap: 8 }}>
                <Mono size={9} style={{ marginLeft: 4 }}>{`GUESTBOOK · ${book.length}`}</Mono>
                {!me ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput value={note} onChangeText={setNote} maxLength={120} placeholder={`Sign ${name}’s guestbook`} placeholderTextColor={color.dim} style={{ flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.semibold, fontSize: 14 }} />
                    <Press
                      accessibilityRole="button"
                      accessibilityLabel="Sign"
                      disabled={!note.trim()}
                      onPress={() => {
                        extras.sign(id, note.trim());
                        setNote('');
                      }}
                      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: note.trim() ? color.paper : color.w(0.08), alignItems: 'center', justifyContent: 'center' }}>
                      <IconSend c={note.trim() ? color.ink : color.smoke} />
                    </Press>
                  </View>
                ) : null}
                {book.length === 0 ? <Empty text="No notes yet." /> : null}
                {book.map((g) => (
                  <Appear key={g.id} y={12} spring>
                  <Glass tone="solid" radius={18} style={{ padding: 12, flexDirection: 'row', gap: 10 }}>
                    <Avatar id={g.author} size={30} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Mono size={8}>{`${PEOPLE[g.author]?.name} · ${PEOPLE[g.author]?.city}`}</Mono>
                      <Txt style={{ fontFamily: font.semibold, fontSize: 14, lineHeight: 19 }}>{g.text}</Txt>
                    </View>
                  </Glass>
                  </Appear>
                ))}
              </View>
            </View>
          ) : null}
          {tab === 'Links' ? (
            links.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {links.map(({ link, chain }, k) => {
                  const n = pathOf(chain, link.id).findIndex((l) => l.id === link.id) + 1;
                  return (
                    <Appear key={link.id} y={10} delay={k * 50} style={{ width: '32.2%' }}>
                      <Dark>
<Press
                        accessibilityRole="button"
                        accessibilityLabel={`${chain.title}, link ${n}. Long press to save`}
                        onPress={() => playLink(chain, link)}
                        onLongPress={() => (link.media.type === 'video' ? saveToPhotos(link.media.uri, 'Your link is in Photos') : toast('Only your own recordings can be saved'))}
                        scaleTo={0.97}
                        style={{ aspectRatio: 3 / 4, borderRadius: 18, overflow: 'hidden', backgroundColor: darkColors.panel }}>
                        <Thumb link={link} style={{ position: 'absolute', inset: 0 }} />
                        <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.85)']} locations={[0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
                        <View style={{ position: 'absolute', left: 7, top: 7, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.45)' }}>
                          <IconPlay size={9} c={darkColors.paper} />
                          <Mono c={darkColors.paper} size={8}>{compactNum(viewsOf(snap, link))}</Mono>
                        </View>
                        <View style={{ position: 'absolute', left: 8, right: 8, bottom: 8, gap: 2 }}>
                          <Mono c={darkColors.paper} size={8}>{`LINK ${String(n).padStart(2, '0')}`}</Mono>
                          <Txt numberOfLines={1} style={{ fontFamily: font.heavy, fontSize: 11 }}>{chain.title}</Txt>
                        </View>
                      </Press>
</Dark>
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
        </Swap>
      </View>
    </View>
  );
}

function ChainTileBody({ chain, who, big }: { chain: Chain; who: string; big?: boolean }) {
  const color = darkColors;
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
                {k > 0 ? <Seam h={12} stroke={color.t(0.5)} /> : null}
                <Thumb link={l} style={{ width: big ? 22 : 18, height: big ? 28 : 24, borderRadius: 6, borderWidth: l.author === who ? 1.5 : 0, borderColor: color.paper }} />
              </View>
            ))}
            {!done ? (
              <>
                <Seam h={12} stroke={color.t(0.5)} />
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
  const color = useColors();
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

/** Sits on footage: always dark. */
function ChainTile(props: Parameters<typeof ChainTileBody>[0]) {
  return (
    <Dark>
      <ChainTileBody {...props} />
    </Dark>
  );
}
