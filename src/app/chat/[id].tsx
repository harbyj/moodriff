import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { memo, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, FlatList, KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { LinkMark, Seam } from '@/components/Brand';
import { RoundButton } from '@/components/Buttons';
import { Glass } from '@/components/Glass';
import { IconClose, IconCut, IconHeart, IconMore, IconPlay, IconSend } from '@/components/Icons';
import { Pop } from '@/components/Motion';
import { haptic, Press } from '@/components/Press';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { Verified } from '@/components/Verified';
import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain, Conversation, Link, Message } from '@/data/types';
import { localTime } from '@/lib/cities';
import { extras, useExtras } from '@/lib/extras';
import { reduced } from '@/lib/motion';
import { toast, uiStore } from '@/lib/ui';
import { darkColors, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const MIN = 60_000;
const REACTIONS = ['❤️', '😂', '🔥', '😮', '🥹', '👏'];
const ONLINE = new Set(['sam', 'priya', 'yuna', 'kenji']);

const clock = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const dayLabel = (t: number) => {
  const d = new Date(t);
  const today = new Date();
  const y = new Date(today.getTime() - 86_400_000);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  return same(d, today) ? 'TODAY' : same(d, y) ? 'YESTERDAY' : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
};

/** Find the link a message points at, anywhere in the app. */
function useLink(m?: Message) {
  const snap = useSnapshot();
  if (!m?.linkId) return undefined;
  for (const c of snap.chains) {
    const l = c.links.find((x) => x.id === m.linkId);
    if (l) return { link: l, chain: c };
  }
  return undefined;
}

const watch = (chain: Chain, link?: Link) => {
  uiStore.setVia(chain.id, link && !chain.cut.includes(link.id) ? link.id : undefined);
  router.dismissAll();
  router.navigate('/');
};

/**
 * A conversation. DMs and crew chats share one premium thread: a floating
 * glass header, grouped bubbles with day stamps, reactions and replies on
 * long press, links as playable cards, and a floating composer.
 */
export default function Chat() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const snap = useSnapshot();
  const repo = useRepo();
  const ex = useExtras();
  const insets = useSafeAreaInsets();
  const conv = snap.conversations.find((c) => c.id === id);
  const chain = conv?.chainId ? snap.chains.find((c) => c.id === conv.chainId) : undefined;
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [sel, setSel] = useState<Message | null>(null);
  const [tray, setTray] = useState(false);
  const [typing, setTyping] = useState(false);
  const [headH, setHeadH] = useState(insets.top + 70);
  const [footH, setFootH] = useState(insets.bottom + 64);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const sentAt = useRef(0);

  useEffect(() => {
    if (conv?.unread) repo.markConversationRead(conv.id);
  }, [conv?.unread, conv?.id, repo]);

  // Typing dots between your message and the reply.
  const lastMsg = conv?.messages[conv.messages.length - 1];
  useEffect(() => {
    if (lastMsg && lastMsg.author !== 'you' && lastMsg.at >= sentAt.current) setTyping(false);
  }, [lastMsg]);

  const data = useMemo(() => (conv ? [...conv.messages].reverse() : []), [conv]);
  const byId = useMemo(() => new Map((conv?.messages ?? []).map((m) => [m.id, m])), [conv]);
  if (!conv) return null;

  const responder = conv.kind === 'dm' ? conv.with : chain?.starter;
  const send = (extra?: { linkId?: string }) => {
    const t = text.trim();
    if (!t && !extra?.linkId) return;
    repo.sendMessage(conv.id, t, { replyTo: replyTo?.id, linkId: extra?.linkId });
    haptic.tap();
    setText('');
    setReplyTo(null);
    setTray(false);
    if (responder && responder !== 'you') {
      sentAt.current = Date.now();
      setTimeout(() => setTyping(true), 500);
      setTimeout(() => setTyping(false), 4200);
    }
  };
  const quick = () => {
    repo.sendMessage(conv.id, '❤️');
    haptic.thud();
  };

  const newest = data.find((m) => m.author !== 'system');
  const seen = newest?.author === 'you' && !typing;
  const mine = snap.chains.flatMap((c) => c.links.filter((l) => l.author === 'you'));
  const firstChainLink = chain ? pathOf(chain)[0] : undefined;
  const other = conv.with ? PEOPLE[conv.with] : undefined;
  const tint = other?.tone ?? firstChainLink?.tone ?? color.panel;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.ink }}>
      <LinearGradient colors={[tint, color.ink]} locations={[0, 0.6]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 440, opacity: 0.6 }} />
      <FlatList
        inverted
        data={data}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={{ paddingHorizontal: 12 }}
        ListHeaderComponent={
          <View style={{ paddingTop: 4, paddingBottom: footH + 10 }}>
            {typing && responder ? <Typing who={responder} /> : seen ? <Mono size={8} style={{ alignSelf: 'flex-end', marginRight: 8, marginTop: 2 }}>{`SEEN ${clock(newest!.at + 40_000)}`}</Mono> : null}
          </View>
        }
        ListFooterComponent={
          <View style={{ paddingTop: headH + 8 }}>
            {other ? <Intro id={other.id} /> : chain ? <ChainIntro chain={chain} /> : null}
          </View>
        }
        renderItem={({ item, index }) => {
          const older = data[index + 1];
          const newer = data[index - 1];
          const stamp = !older || item.at - older.at > 60 * MIN;
          const near = (a?: Message, b?: Message) => !!a && !!b && a.author === b.author && a.author !== 'system' && Math.abs(a.at - b.at) < 6 * MIN;
          const newerStamp = !!newer && newer.at - item.at > 60 * MIN;
          return (
            <Bubble
              m={item}
              group={conv.kind === 'chain'}
              first={!near(older, item) || stamp}
              last={!near(item, newer) || newerStamp}
              stamp={stamp}
              reaction={ex.reactions[item.id]}
              quote={item.replyTo ? byId.get(item.replyTo) : undefined}
              onLong={() => {
                haptic.thud();
                setSel(item);
              }}
            />
          );
        }}
      />

      <Header conv={conv} chain={chain} top={insets.top} onLayout={setHeadH} />

      <View onLayout={(e) => setFootH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 10, paddingBottom: insets.bottom + 8, gap: 8 }}>
        {tray ? (
          <Appear y={14}>
            <Glass radius={22} style={{ paddingVertical: 10, gap: 8 }}>
              <Mono size={8} style={{ marginLeft: 14 }}>SEND ONE OF YOUR LINKS</Mono>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, gap: 8 }}>
                {mine.map((l) => (
                  <Press key={l.id} accessibilityRole="button" accessibilityLabel="Send this link" onPress={() => send({ linkId: l.id })}>
                    <Thumb link={l} style={{ width: 54, height: 72, borderRadius: 12 }} />
                  </Press>
                ))}
              </ScrollView>
            </Glass>
          </Appear>
        ) : null}
        {replyTo ? (
          <Appear y={10}>
            <Glass radius={18} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 6, height: 50 }}>
              <View style={{ width: 3, alignSelf: 'stretch', marginVertical: 9, borderRadius: 2, backgroundColor: color.paper }} />
              <View style={{ flex: 1 }}>
                <Mono size={8}>{`REPLYING TO ${replyTo.author === 'you' ? 'YOURSELF' : (PEOPLE[replyTo.author]?.name ?? 'CHAIN').toUpperCase()}`}</Mono>
                <Txt numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 13, color: color.ash }}>{replyTo.text || 'A link'}</Txt>
              </View>
              <Press accessibilityRole="button" accessibilityLabel="Cancel reply" onPress={() => setReplyTo(null)} style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}>
                <IconClose size={16} c={color.ash} />
              </Press>
            </Glass>
          </Appear>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <Press accessibilityRole="button" accessibilityLabel="Send one of your links" onPress={() => setTray((v) => !v)}>
            <Glass radius={24} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <LinkMark width={24} first={color.paper} second={tray ? color.paper : color.red} tail={false} />
            </Glass>
          </Press>
          <Glass radius={24} style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 16, paddingRight: 4 }}>
            <TextInput
              ref={input}
              value={text}
              onChangeText={setText}
              placeholder={conv.kind === 'chain' ? 'Message the crew' : `Message ${other?.name}`}
              placeholderTextColor={color.smoke}
              selectionColor={color.red}
              multiline
              style={{ flex: 1, maxHeight: 120, color: color.paper, paddingTop: 14, paddingBottom: 14, fontFamily: font.semibold, fontSize: 15.5, outlineStyle: 'none' } as object}
            />
            {text.trim() ? (
              <Appear scale={0.6} y={0} style={{ margin: 4 }}>
                <Press accessibilityRole="button" accessibilityLabel="Send" onPress={() => send()} hapticOn={null} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
                  <IconSend size={18} c={color.ink} />
                </Press>
              </Appear>
            ) : (
              <Press accessibilityRole="button" accessibilityLabel="Send a heart" onPress={quick} hapticOn={null} style={{ width: 40, height: 40, margin: 4, alignItems: 'center', justifyContent: 'center' }}>
                <IconHeart size={22} c={color.paper} />
              </Press>
            )}
          </Glass>
        </View>
      </View>

      {sel ? (
        <Actions
          m={sel}
          reaction={ex.reactions[sel.id]}
          bottom={insets.bottom}
          onClose={() => setSel(null)}
          onReply={() => {
            setReplyTo(sel);
            setSel(null);
            setTimeout(() => input.current?.focus(), 50);
          }}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

function Header({ conv, chain, top, onLayout }: { conv: Conversation; chain?: Chain; top: number; onLayout: (h: number) => void }) {
  const color = useColors();
  const path = chain ? pathOf(chain) : [];
  const crew = chain ? [...new Set(chain.links.map((l) => l.author))] : [];
  const p = conv.with ? PEOPLE[conv.with] : undefined;
  const online = p ? ONLINE.has(p.id) : false;
  return (
    <View onLayout={(e) => onLayout(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: top + 4, paddingHorizontal: 10 }}>
      <Glass radius={28} style={{ paddingVertical: 6, paddingHorizontal: 6, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <RoundButton onPress={() => router.back()} />
          {p ? (
            <Press accessibilityRole="button" accessibilityLabel={`${p.name}'s profile`} hapticOn={null} scaleTo={0.98} onPress={() => router.push({ pathname: '/profile/[id]', params: { id: p.id } })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View>
                <Avatar id={p.id} size={40} />
                {online ? <View style={{ position: 'absolute', right: -1, bottom: -1, width: 13, height: 13, borderRadius: 7, backgroundColor: '#3DDC84', borderWidth: 2.5, borderColor: color.panel }} /> : null}
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Txt numberOfLines={1} style={{ fontFamily: font.black, fontSize: 17 }}>{p.name}</Txt>
                  <Verified id={p.id} size={15} />
                </View>
                <Txt numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 12, color: online ? '#3DDC84' : color.smoke }}>
                  {online ? 'Active now' : `${p.city} · ${localTime(p.city, Date.now())} there`}
                </Txt>
              </View>
            </Press>
          ) : chain ? (
            <View style={{ flex: 1, gap: 3 }}>
              <Txt numberOfLines={1} style={{ fontFamily: font.black, fontSize: 17 }}>{chain.title}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ flexDirection: 'row' }}>
                  {crew.slice(0, 4).map((a, k) => (
                    <View key={a} style={{ marginLeft: k ? -6 : 0, borderRadius: 10, borderWidth: 1.5, borderColor: color.panel }}>
                      <Avatar id={a} size={17} />
                    </View>
                  ))}
                </View>
                <Mono size={8}>{`CREW · ${crew.length} · ${path.length}/${chain.length} LINKS`}</Mono>
              </View>
            </View>
          ) : null}
          {chain ? (
            <Press accessibilityRole="button" onPress={() => watch(chain)} style={{ height: 36, paddingHorizontal: 14, marginRight: 4, borderRadius: 18, backgroundColor: color.paper, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <IconPlay size={13} c={color.ink} />
              <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.ink }}>Watch</Txt>
            </Press>
          ) : (
            <Press accessibilityRole="button" accessibilityLabel="Profile" onPress={() => p && router.push({ pathname: '/profile/[id]', params: { id: p.id } })} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <IconMore c={color.paper} />
            </Press>
          )}
        </View>
        {chain ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 30, paddingLeft: 8, marginBottom: 4 }}>
            {path.map((l, k) => (
              <Press key={l.id} accessibilityRole="button" accessibilityLabel={`Watch link ${k + 1}`} hapticOn={null} onPress={() => watch(chain, l)} style={{ flexDirection: 'row' }}>
                {k > 0 ? <Seam h={14} /> : null}
                <Thumb link={l} style={{ width: 24, height: 30, borderRadius: 7 }} />
              </Press>
            ))}
            {path.length < chain.length ? (
              <>
                <Seam h={14} />
                <View style={{ width: 24, height: 30, borderRadius: 7, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
              </>
            ) : null}
          </View>
        ) : null}
      </Glass>
    </View>
  );
}

/** Top of a DM: who this is, like the first page of a letter. */
function Intro({ id }: { id: string }) {
  const color = useColors();
  const snap = useSnapshot();
  const p = PEOPLE[id];
  const shared = snap.chains.filter((c) => c.links.some((l) => l.author === id) && c.links.some((l) => l.author === 'you')).length;
  return (
    <Appear y={10} style={{ alignItems: 'center', paddingVertical: 22, gap: 6 }}>
      <Avatar id={id} size={84} />
      <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Txt style={{ fontFamily: font.black, fontSize: 24, letterSpacing: -0.6 }}>{p.name}</Txt>
        <Verified id={id} size={19} />
      </View>
      <Mono size={9}>{`@${p.handle} · ${p.city}`}</Mono>
      <Txt style={{ fontFamily: font.semibold, fontSize: 13, color: color.smoke }}>
        {shared ? `You’re in ${shared} chain${shared === 1 ? '' : 's'} together` : `${p.followers.toLocaleString()} followers`}
      </Txt>
      <Press accessibilityRole="button" onPress={() => router.push({ pathname: '/profile/[id]', params: { id } })} style={{ marginTop: 8 }}>
        <Glass radius={17} style={{ height: 34, paddingHorizontal: 16, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: font.heavy, fontSize: 13 }}>View profile</Txt>
        </Glass>
      </Press>
    </Appear>
  );
}

function ChainIntro({ chain }: { chain: Chain }) {
  const color = useColors();
  return (
    <Appear y={10} style={{ alignItems: 'center', paddingVertical: 20, gap: 6 }}>
      <LinkMark width={44} first={color.paper} second={color.red} tail={false} />
      <Txt style={{ marginTop: 6, fontFamily: font.black, fontSize: 20, letterSpacing: -0.4, textAlign: 'center' }}>{`The crew of “${chain.title}”`}</Txt>
      <Txt style={{ fontFamily: font.semibold, fontSize: 13, color: color.smoke, textAlign: 'center', paddingHorizontal: 30 }}>Only people who added a link are here. Every new catch lands in the chat.</Txt>
    </Appear>
  );
}

const Bubble = memo(function Bubble({
  m,
  group,
  first,
  last,
  stamp,
  reaction,
  quote,
  onLong,
}: {
  m: Message;
  group: boolean;
  first: boolean;
  last: boolean;
  stamp: boolean;
  reaction?: string;
  quote?: Message;
  onLong: () => void;
}) {
  const color = useColors();
  const found = useLink(m);
  const tap = useRef(0);
  const Stamp = stamp ? <Mono size={8} style={{ alignSelf: 'center', marginTop: 18, marginBottom: 6 }}>{`${dayLabel(m.at)} · ${clock(m.at)}`}</Mono> : null;

  if (m.author === 'system') {
    return (
      <View>
        {Stamp}
        <Appear y={6} style={{ alignItems: 'center', marginVertical: 8 }}>
          <Press accessibilityRole="button" disabled={!found} hapticOn={null} onPress={() => found && watch(found.chain, found.link)}>
            <Glass radius={found ? 18 : 15} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: found ? 5 : 12, paddingRight: 14, height: found ? 56 : 30 }}>
              {found ? <Thumb link={found.link} style={{ width: 34, height: 46, borderRadius: 12 }} /> : <IconCut size={13} c={color.ash} />}
              <View style={{ gap: 2 }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 12.5, color: color.paper }}>{m.text}</Txt>
                {found ? <Mono size={8}>{`${PEOPLE[found.link.author]?.city} · ${found.link.duration.toFixed(1)}S · TAP TO WATCH`}</Mono> : null}
              </View>
            </Glass>
          </Press>
        </Appear>
      </View>
    );
  }

  const mine = m.author === 'you';
  const p = PEOPLE[m.author];
  const R = 22;
  const r = 7;
  const radius = mine
    ? { borderTopLeftRadius: R, borderBottomLeftRadius: R, borderTopRightRadius: first ? R : r, borderBottomRightRadius: last ? R : r }
    : { borderTopRightRadius: R, borderBottomRightRadius: R, borderTopLeftRadius: first ? R : r, borderBottomLeftRadius: last ? R : r };
  const emojiOnly = !m.linkId && /^\p{Extended_Pictographic}{1,3}$/u.test(m.text.replace(/\s|\uFE0F/g, ''));
  const onPress = () => {
    const now = Date.now();
    if (now - tap.current < 300) {
      extras.react(m.id, reaction === '❤️' ? null : '❤️');
      haptic.tap();
      tap.current = 0;
    } else tap.current = now;
  };

  return (
    <View style={{ marginTop: first ? 10 : 2 }}>
      {Stamp}
      <Appear y={8} scale={0.97} style={{ flexDirection: 'row', justifyContent: mine ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8 }}>
        {!mine && group ? (
          last ? (
            <Press onPress={() => router.push({ pathname: '/profile/[id]', params: { id: m.author } })} hapticOn={null} style={{ marginBottom: 18 }}>
              <Avatar id={m.author} size={28} />
            </Press>
          ) : (
            <View style={{ width: 28 }} />
          )
        ) : null}
        <View style={{ maxWidth: '78%', alignItems: mine ? 'flex-end' : 'flex-start', paddingBottom: reaction && !last ? 14 : 0 }}>
          {!mine && group && first ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 12, marginBottom: 4 }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 12, color: color.ash }}>{p?.name}</Txt>
              <Verified id={m.author} size={12} />
            </View>
          ) : null}
          <Press accessibilityRole="button" accessibilityHint="Double tap to like, hold for more" hapticOn={null} scaleTo={0.97} onPress={onPress} onLongPress={onLong} delayLongPress={320}>
            {found ? (
              <LinkCard found={found} mine={mine} caption={m.text} radius={radius} />
            ) : emojiOnly ? (
              <Txt style={{ fontSize: 46, lineHeight: 54 }}>{m.text}</Txt>
            ) : (
              <View
                style={{
                  ...radius,
                  paddingHorizontal: 15,
                  paddingTop: quote ? 8 : 10,
                  paddingBottom: 10,
                  backgroundColor: mine ? color.paper : color.w(0.1),
                  borderWidth: mine ? 0 : 1,
                  borderColor: color.w(0.07),
                }}>
                {quote ? (
                  <View style={{ marginBottom: 6, paddingLeft: 9, borderLeftWidth: 3, borderLeftColor: mine ? 'rgba(127,127,127,0.55)' : color.w(0.3) }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 11.5, color: mine ? color.ink : color.ash, opacity: 0.75 }}>{quote.author === 'you' ? 'You' : PEOPLE[quote.author]?.name ?? 'Chain'}</Txt>
                    <Txt numberOfLines={2} style={{ fontFamily: font.semibold, fontSize: 12.5, color: mine ? color.ink : color.ash, opacity: 0.7 }}>{quote.text || 'A link'}</Txt>
                  </View>
                ) : null}
                <Txt style={{ fontFamily: font.semibold, fontSize: 15.5, lineHeight: 21, color: mine ? color.ink : color.paper }}>{m.text}</Txt>
              </View>
            )}
          </Press>
          {last ? <Mono size={7} style={{ marginTop: 5, marginHorizontal: 10 }}>{clock(m.at)}</Mono> : null}
          {reaction ? (
            <View style={{ position: 'absolute', bottom: last ? 4 : -2, [mine ? 'left' : 'right']: -6 }}>
              <Pop value={reaction} to={1.35}>
                <Appear scale={0.5} y={0}>
                  <View style={{ height: 26, minWidth: 30, paddingHorizontal: 6, borderRadius: 13, backgroundColor: color.panel, borderWidth: 2, borderColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
                    <Txt style={{ fontSize: 13 }}>{reaction}</Txt>
                  </View>
                </Appear>
              </Pop>
            </View>
          ) : null}
        </View>
      </Appear>
    </View>
  );
});

function LinkCard({ found, mine, caption, radius }: { found: { link: Link; chain: Chain }; mine: boolean; caption: string; radius: object }) {
  const { link, chain } = found;
  const who = PEOPLE[link.author];
  const k = pathOf(chain).findIndex((l) => l.id === link.id);
  return (
    <Dark>
      <View style={{ ...radius, width: 172, overflow: 'hidden', backgroundColor: darkColors.panel }}>
        <Thumb link={link} style={{ width: 172, height: 224 }} />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.78)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 }} />
        <View style={{ position: 'absolute', top: 10, left: 10 }}>
          <Glass radius={12} style={{ height: 24, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <IconPlay size={10} c={darkColors.paper} />
            <Mono size={8} c={darkColors.paper}>{`${link.duration.toFixed(1)}S`}</Mono>
          </Glass>
        </View>
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 10, gap: 2 }}>
          <Txt numberOfLines={1} style={{ fontFamily: font.black, fontSize: 14, color: darkColors.paper }}>{chain.title}</Txt>
          <Mono size={8} c={darkColors.ash}>{`${k >= 0 ? `LINK ${String(k + 1).padStart(2, '0')} · ` : ''}${who?.name.toUpperCase()}${mine ? ' · SENT BY YOU' : ''}`}</Mono>
          {caption ? <Txt numberOfLines={2} style={{ marginTop: 4, fontFamily: font.semibold, fontSize: 13, color: darkColors.paper }}>{caption}</Txt> : null}
        </View>
        <Press accessibilityRole="button" accessibilityLabel={`Watch ${who?.name}'s link`} hapticOn={null} scaleTo={1} onPress={() => watch(chain, link)} style={{ position: 'absolute', left: 0, right: 0, top: 40, bottom: 0 }} />
      </View>
    </Dark>
  );
}

/** Three dots that bob while the other side is "typing". */
function Typing({ who }: { who: string }) {
  const color = useColors();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced()) return;
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [t]);
  return (
    <Appear y={8} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 }}>
      <Avatar id={who} size={28} />
      <View style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, borderBottomLeftRadius: 7, backgroundColor: color.w(0.1), flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: color.ash,
              opacity: t.interpolate({ inputRange: [0, 0.15 + i * 0.15, 0.3 + i * 0.15, 0.45 + i * 0.15, 1], outputRange: [0.35, 0.35, 1, 0.35, 0.35] }),
              transform: [{ translateY: t.interpolate({ inputRange: [0, 0.15 + i * 0.15, 0.3 + i * 0.15, 0.45 + i * 0.15, 1], outputRange: [0, 0, -3, 0, 0] }) }],
            }}
          />
        ))}
      </View>
    </Appear>
  );
}

/** Hold a message: react, reply, copy. */
function Actions({ m, reaction, bottom, onClose, onReply }: { m: Message; reaction?: string; bottom: number; onClose: () => void; onReply: () => void }) {
  const color = useColors();
  const mine = m.author === 'you';
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: reduced() ? 0 : 160, useNativeDriver: true }).start();
  }, [fade]);
  const actions: { label: string; on: () => void; danger?: boolean }[] = [
    { label: 'Reply', on: onReply },
    {
      label: 'Copy text',
      on: () => {
        Clipboard.setStringAsync(m.text).catch(() => {});
        toast('Copied');
        onClose();
      },
    },
    ...(reaction
      ? [
          {
            label: 'Remove reaction',
            on: () => {
              extras.react(m.id, null);
              onClose();
            },
          },
        ]
      : []),
    {
      label: mine ? 'Unsend' : 'Report',
      danger: true,
      on: () => {
        toast(mine ? 'Unsend comes with the real backend' : 'Thanks. We’ll take a look');
        onClose();
      },
    },
  ];
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', opacity: fade }}>
        <Press accessibilityRole="button" accessibilityLabel="Close" hapticOn={null} scaleTo={1} onPress={onClose} style={{ flex: 1 }} />
      </Animated.View>
      <View style={{ position: 'absolute', left: 14, right: 14, bottom: bottom + 18, gap: 10, alignItems: mine ? 'flex-end' : 'flex-start' }}>
        <Appear y={16} scale={0.9}>
          <View style={{ flexDirection: 'row', padding: 6, gap: 2, borderRadius: 28, backgroundColor: color.panel, borderWidth: 1, borderColor: color.w(0.1) }}>
            {REACTIONS.map((e, i) => (
              <Appear key={e} y={10} scale={0.4} delay={i * 30}>
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={`React ${e}`}
                  onPress={() => {
                    extras.react(m.id, e);
                    onClose();
                  }}
                  style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: reaction === e ? color.w(0.18) : 'transparent' }}>
                  <Txt style={{ fontSize: 26, lineHeight: 32 }}>{e}</Txt>
                </Press>
              </Appear>
            ))}
          </View>
        </Appear>
        <Appear y={12} scale={0.97} delay={40} style={{ maxWidth: '82%' }}>
          <View style={{ paddingHorizontal: 15, paddingVertical: 10, borderRadius: 22, backgroundColor: mine ? color.paper : color.panel }}>
            <Txt numberOfLines={6} style={{ fontFamily: font.semibold, fontSize: 15.5, lineHeight: 21, color: mine ? color.ink : color.paper }}>{m.text || 'A link'}</Txt>
          </View>
        </Appear>
        <Appear y={12} delay={70} style={{ width: 230 }}>
          <View style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: color.panel, borderWidth: 1, borderColor: color.w(0.1) }}>
            {actions.map((a, i) => (
              <Press key={a.label} accessibilityRole="button" scaleTo={0.98} onPress={a.on} style={{ height: 48, paddingHorizontal: 16, justifyContent: 'center', borderBottomWidth: i < actions.length - 1 ? 1 : 0, borderBottomColor: color.w(0.07) }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 15, color: a.danger ? color.blush : color.paper }}>{a.label}</Txt>
              </Press>
            ))}
          </View>
        </Appear>
      </View>
    </View>
  );
}
