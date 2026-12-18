import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BlurView } from 'expo-blur';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, type TextInputInstance, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Seam } from '@/components/Brand';
import { Glass } from '@/components/Glass';
import { Thumb } from '@/components/Thumb';
import { IconClose, IconEdit, IconFlag, IconHeart, IconLinkCopy, IconPin, IconPlay, IconSend, IconTrash } from '@/components/Icons';
import { MediaView } from '@/components/Media';
import { haptic, Press } from '@/components/Press';
import { Sheet, SheetRow } from '@/components/Sheet';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain, Comment } from '@/data/types';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

const REACTIONS = ['🔥', '😂', '😮', '❤️', '👏', '🥲'];

const ago = (at: number) => {
  const m = Math.max(1, Math.round((Date.now() - at) / 60_000));
  if (m < 60) return `${m}M`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}H` : `${Math.round(h / 24)}D`;
};

/**
 * Public comments on a chain. This is the audience's space; the crew chat is
 * where the people who made links talk to each other.
 */
function CommentsScreen() {
  const color = useColors();
  const { chainId, linkId } = useLocalSearchParams<{ chainId: string; linkId?: string }>();
  const snap = useSnapshot();
  const repo = useRepo();
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const chain = snap.chains.find((c) => c.id === chainId);
  const path = useMemo(() => (chain ? pathOf(chain, ui.via[chain.id]) : []), [chain, ui.via]);
  const [sort, setSort] = useState<'top' | 'new'>('top');
  const [only, setOnly] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [editing, setEditing] = useState<Comment | null>(null);
  const [about, setAbout] = useState<string | null>(linkId || null);
  const [menu, setMenu] = useState<Comment | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const input = useRef<TextInputInstance>(null);
  const { height } = useWindowDimensions();
  // The clip keeps playing above the sheet.
  useEffect(() => {
    uiStore.setOverlay(true);
    return () => uiStore.setOverlay(false);
  }, []);

  const all = useMemo(() => snap.comments.filter((c) => c.chainId === chainId), [snap.comments, chainId]);
  const tops = useMemo(() => {
    const list = all.filter((c) => !c.parentId && (!only || c.linkId === only));
    const score = (c: Comment) => c.likes + Object.values(c.reactions).reduce((a, b) => a + b, 0) + all.filter((r) => r.parentId === c.id).length * 2;
    return list.sort((a, b) => {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return sort === 'top' ? score(b) - score(a) : b.at - a.at;
    });
  }, [all, only, sort]);

  if (!chain) return null;
  const crew = new Set(chain.links.map((l) => l.author));

  const send = () => {
    const t = text.trim();
    if (!t) return;
    haptic.tap();
    if (editing) {
      repo.editComment(editing.id, t);
      setEditing(null);
      setText('');
      toast('Comment edited');
      return;
    }
    repo.addComment(chain.id, t, { parentId: replyTo?.parentId ?? replyTo?.id, linkId: replyTo ? undefined : (about ?? undefined) });
    if (replyTo) setOpen((o) => ({ ...o, [replyTo.parentId ?? replyTo.id]: true }));
    setText('');
    setReplyTo(null);
    if (!replyTo) setSort('new');
  };

  const startReply = (c: Comment) => {
    setReplyTo(c);
    setText(c.author !== 'you' ? `@${PEOPLE[c.author]?.handle} ` : '');
    setTimeout(() => input.current?.focus(), 50);
  };

  const jump = (id: string) => {
    uiStore.jumpTo(chain.id, id);
    router.back();
  };

  const aboutLink = about ? chain.links.find((l) => l.id === about) : undefined;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: 'transparent' }}>
      <Pressable accessibilityLabel="Close comments" onPress={() => router.back()} style={{ height: Math.round(height * 0.27) }} />
      <View style={{ flex: 1, isolation: 'isolate', borderTopLeftRadius: 34, borderTopRightRadius: 34, overflow: 'hidden', borderTopWidth: 1, borderColor: color.w(0.14) }}>
      <BlurView intensity={50} tint="dark" style={[StyleSheet.absoluteFill, { zIndex: -1 }]} />
      <View style={[StyleSheet.absoluteFill, { zIndex: -1, backgroundColor: 'rgba(21,20,25,0.84)' }]} />
      <View style={{ alignItems: 'center', paddingTop: 8 }}>
        <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: color.w(0.28) }} />
      </View>
      <View style={{ paddingTop: 10, paddingHorizontal: 16, paddingBottom: 8, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, gap: 3 }}>
            <Txt style={{ fontFamily: font.black, fontSize: 22, letterSpacing: -0.5 }}>{`${all.length} comments`}</Txt>
            <Mono size={8}>{chain.title.toUpperCase()}</Mono>
          </View>
          <View style={{ flexDirection: 'row', backgroundColor: color.w(0.08), borderRadius: 17, padding: 3 }}>
            {(['top', 'new'] as const).map((k) => (
              <Press key={k} accessibilityRole="button" accessibilityState={{ selected: sort === k }} onPress={() => setSort(k)} style={{ height: 28, paddingHorizontal: 12, borderRadius: 14, justifyContent: 'center', backgroundColor: sort === k ? color.paper : 'transparent' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 12, color: sort === k ? color.ink : color.ash }}>{k === 'top' ? 'Top' : 'New'}</Txt>
              </Press>
            ))}
          </View>
        </View>
        {/* Filter by link: the chain itself is the index. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingRight: 8 }}>
          <Press accessibilityRole="button" accessibilityState={{ selected: !only }} onPress={() => setOnly(null)} style={{ height: 42, paddingHorizontal: 13, borderRadius: 12, justifyContent: 'center', backgroundColor: !only ? color.paper : color.w(0.08), marginRight: 8 }}>
            <Txt style={{ fontFamily: font.bold, fontSize: 12, color: !only ? color.ink : color.ash }}>All</Txt>
          </Press>
          {path.map((l, k) => {
            const on = only === l.id;
            const n = all.filter((c) => !c.parentId && c.linkId === l.id).length;
            return (
              <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                {k > 0 ? <Seam h={12} /> : null}
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={`Comments on link ${k + 1}, ${PEOPLE[l.author]?.name}`}
                  accessibilityState={{ selected: on }}
                  onPress={() => setOnly(on ? null : l.id)}
                  style={{ width: 34, height: 42, borderRadius: 10, overflow: 'hidden', borderWidth: on ? 2 : 0, borderColor: color.paper }}>
                  <Thumb link={l} style={{ position: 'absolute', inset: 0 }} />
                  {n ? (
                    <View style={{ position: 'absolute', right: 2, bottom: 2, minWidth: 14, height: 14, borderRadius: 7, paddingHorizontal: 3, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
                      <Mono size={8} c={color.paper} style={{ letterSpacing: 0 }}>{String(n)}</Mono>
                    </View>
                  ) : null}
                </Press>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={tops}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={
          <View style={{ padding: 32, alignItems: 'center', gap: 8 }}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 18 }}>{only ? 'Nothing on this link yet' : 'No comments yet'}</Txt>
            <Txt style={{ fontFamily: font.regular, fontSize: 14, color: color.smoke, textAlign: 'center' }}>Say what you saw. Tag a link so people can jump to it.</Txt>
          </View>
        }
        renderItem={({ item }) => {
          const replies = all.filter((r) => r.parentId === item.id).sort((a, b) => a.at - b.at);
          const shown = open[item.id] ? replies : replies.slice(0, 1);
          return (
            <View>
              <CommentRow c={item} chain={chain} crew={crew} path={path} onReply={startReply} onMenu={setMenu} onJump={jump} />
              {shown.map((r) => (
                <CommentRow key={r.id} c={r} chain={chain} crew={crew} path={path} reply onReply={startReply} onMenu={setMenu} onJump={jump} />
              ))}
              {replies.length > shown.length ? (
                <Press onPress={() => setOpen((o) => ({ ...o, [item.id]: true }))} hapticOn={null} style={{ marginLeft: 70, height: 32, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 22, height: 1, backgroundColor: color.rule }} />
                  <Txt style={{ fontFamily: font.bold, fontSize: 12, color: color.ash }}>{`View ${replies.length - shown.length} more ${replies.length - shown.length === 1 ? 'reply' : 'replies'}`}</Txt>
                </Press>
              ) : null}
            </View>
          );
        }}
      />

      <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12) + 4, gap: 8 }}>
        {editing ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Mono size={9} c={color.ash} style={{ flex: 1 }}>EDITING YOUR COMMENT</Mono>
            <Press accessibilityLabel="Cancel edit" onPress={() => { setEditing(null); setText(''); }} style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>
              <IconClose size={14} c={color.ash} />
            </Press>
          </View>
        ) : replyTo ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Mono size={9} c={color.ash} style={{ flex: 1 }}>{`REPLYING TO ${PEOPLE[replyTo.author]?.name.toUpperCase()}`}</Mono>
            <Press accessibilityLabel="Cancel reply" onPress={() => { setReplyTo(null); setText(''); }} style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>
              <IconClose size={14} c={color.ash} />
            </Press>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {aboutLink ? (
              <Press accessibilityRole="button" accessibilityLabel="Remove link tag" onPress={() => setAbout(null)} style={{ height: 28, paddingLeft: 4, paddingRight: 10, borderRadius: 14, backgroundColor: color.panel, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 20, height: 20, borderRadius: 10, overflow: 'hidden' }}>
                  <MediaView media={aboutLink.media} still={0.5} grain={0} playing={false} />
                </View>
                <Mono size={9} c={color.paper}>{`LINK ${pad2(path.findIndex((l) => l.id === aboutLink.id) + 1)} · ${PEOPLE[aboutLink.author]?.name.toUpperCase()}`}</Mono>
                <IconClose size={11} c={color.ash} />
              </Press>
            ) : (
              <Press accessibilityRole="button" onPress={() => setAbout(linkId || path[0]?.id || null)} style={{ height: 28, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: color.rule, justifyContent: 'center' }}>
                <Mono size={9}>+ TAG A LINK</Mono>
              </Press>
            )}
            <View style={{ flex: 1 }} />
            {REACTIONS.slice(0, 4).map((e) => (
              <Press key={e} accessibilityLabel={`Add ${e}`} onPress={() => setText((t) => t + e)} style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontSize: 18 }}>{e}</Txt>
              </Press>
            ))}
          </View>
        )}
        <Glass radius={28} tone="solid" style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 6 }}>
          <Avatar id="you" size={42} />
          <TextInput
            ref={input}
            value={text}
            onChangeText={setText}
            placeholder={editing ? 'Edit your comment' : replyTo ? 'Write a reply' : 'Add a comment'}
            placeholderTextColor={color.smoke}
            selectionColor={color.red}
            multiline
            maxLength={300}
            style={{ flex: 1, maxHeight: 110, minHeight: 42, color: color.paper, paddingHorizontal: 2, paddingTop: 11, paddingBottom: 11, fontFamily: font.semibold, fontSize: 15 }}
          />
          <Press
            accessibilityRole="button"
            accessibilityLabel="Post"
            disabled={!text.trim()}
            onPress={send}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: text.trim() ? color.paper : color.w(0.08), alignItems: 'center', justifyContent: 'center' }}>
            <IconSend c={text.trim() ? color.ink : color.smoke} />
          </Press>
        </Glass>
      </View>
      </View>

      <CommentMenu
        c={menu}
        chain={chain}
        onClose={() => setMenu(null)}
        onEdit={(c) => {
          setReplyTo(null);
          setEditing(c);
          setText(c.text);
          setTimeout(() => input.current?.focus(), 50);
        }}
      />
    </KeyboardAvoidingView>
  );
}

function CommentRow({
  c,
  chain,
  crew,
  path,
  reply,
  onReply,
  onMenu,
  onJump,
}: {
  c: Comment;
  chain: Chain;
  crew: Set<string>;
  path: ReturnType<typeof pathOf>;
  reply?: boolean;
  onReply: (c: Comment) => void;
  onMenu: (c: Comment) => void;
  onJump: (linkId: string) => void;
}) {
  const color = useColors();
  const repo = useRepo();
  const p = PEOPLE[c.author];
  const link = c.linkId ? chain.links.find((l) => l.id === c.linkId) : undefined;
  const at = link ? path.findIndex((l) => l.id === link.id) : -1;
  const role = c.author === chain.starter ? 'STARTER' : crew.has(c.author) ? 'CREW' : null;
  const reactions = Object.entries(c.reactions).sort((a, b) => b[1] - a[1]);
  // Double tap a comment to like it, like the video.
  const last = useRef(0);
  return (
    <Appear y={6}>
      <Press
        onLongPress={() => {
          haptic.thud();
          onMenu(c);
        }}
        onPress={() => {
          const now = Date.now();
          if (now - last.current < 280) {
            if (!c.liked) {
              haptic.tap();
              repo.toggleCommentLike(c.id);
            }
            last.current = 0;
          } else last.current = now;
        }}
        hapticOn={null}
        scaleTo={0.99}
        delayLongPress={350}
        style={{ flexDirection: 'row', gap: 12, paddingLeft: reply ? 70 : 16, paddingRight: 16, paddingVertical: 10 }}>
        <Press onPress={() => router.push({ pathname: '/profile/[id]', params: { id: c.author } })} hapticOn={null}>
          <Avatar id={c.author} size={reply ? 28 : 38} />
        </Press>
        <View style={{ flex: 1, gap: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.heavy, fontSize: 14 }}>{p?.name ?? c.author}</Txt><Verified id={c.author} size={13} /></View>
            {role ? (
              <View style={{ height: 16, paddingHorizontal: 5, borderRadius: 4, backgroundColor: role === 'STARTER' ? color.paper : color.panel, justifyContent: 'center' }}>
                <Mono size={8} c={role === 'STARTER' ? color.ink : color.ash}>{role}</Mono>
              </View>
            ) : null}
            <Mono size={9}>{`${p?.city ?? ''} · ${ago(c.at)}`}</Mono>
            {c.pinned ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <IconPin size={11} c={color.ash} />
                <Mono size={8} c={color.ash}>{`PINNED BY ${PEOPLE[chain.starter]?.name.toUpperCase()}`}</Mono>
              </View>
            ) : null}
          </View>
          <Rich text={c.text} />
          {c.edited ? <Mono size={7} style={{ marginTop: 2 }}>EDITED</Mono> : null}
          {link && !reply ? (
            <Press
              accessibilityRole="button"
              accessibilityLabel={`Watch link ${at + 1}`}
              onPress={() => onJump(link.id)}
              style={{ alignSelf: 'flex-start', height: 26, paddingLeft: 3, paddingRight: 10, borderRadius: 13, backgroundColor: color.panel, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
                <IconPlay size={9} c={color.ink} />
              </View>
              <Mono size={9} c={color.paper}>{`${at >= 0 ? `LINK ${pad2(at + 1)}` : 'OTHER TAKE'} · ${PEOPLE[link.author]?.city.toUpperCase()}`}</Mono>
            </Press>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {reactions.map(([e, n]) => {
              const mine = c.mine.includes(e);
              return (
                <Press
                  key={e}
                  accessibilityRole="button"
                  accessibilityState={{ selected: mine }}
                  accessibilityLabel={`${e} ${n}`}
                  onPress={() => repo.toggleCommentReaction(c.id, e)}
                  style={{ height: 26, paddingHorizontal: 8, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: mine ? 'rgba(255,36,92,0.16)' : color.panel, borderWidth: 1, borderColor: mine ? color.red : 'transparent' }}>
                  <Txt style={{ fontSize: 12 }}>{e}</Txt>
                  <Txt style={{ fontFamily: font.bold, fontSize: 11, color: mine ? color.onRed : color.ash }}>{String(n)}</Txt>
                </Press>
              );
            })}
            <Press accessibilityRole="button" accessibilityLabel="React" onPress={() => onMenu(c)} style={{ height: 26, width: 30, borderRadius: 13, borderWidth: 1, borderColor: color.rule, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.bold, fontSize: 12, color: color.ash }}>☺+</Txt>
            </Press>
            <Press accessibilityRole="button" onPress={() => onReply(c)} hapticOn={null} style={{ height: 26, paddingHorizontal: 6, justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.bold, fontSize: 12, color: color.ash }}>Reply</Txt>
            </Press>
          </View>
        </View>
        <Press
          accessibilityRole="button"
          accessibilityState={{ selected: c.liked }}
          accessibilityLabel={`Like, ${c.likes}`}
          onPress={() => repo.toggleCommentLike(c.id)}
          style={{ width: 32, alignItems: 'center', gap: 2, paddingTop: 4 }}>
          <IconHeart size={17} c={c.liked ? color.red : color.smoke} fill={c.liked ? color.red : 'none'} />
          {c.likes ? <Txt style={{ fontFamily: font.bold, fontSize: 11, color: c.liked ? color.red : color.smoke }}>{String(c.likes)}</Txt> : null}
        </Press>
      </Press>
    </Appear>
  );
}

/** Comment text with @mentions picked out. */
function Rich({ text }: { text: string }) {
  const color = useColors();
  const parts = text.split(/(@[\w.]+)/g);
  return (
    <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: color.paper }}>
      {parts.map((s, i) => {
        if (!s.startsWith('@')) return s;
        const who = Object.values(PEOPLE).find((p) => `@${p.handle}` === s || `@${p.id}` === s);
        return (
          <Txt key={i} onPress={who ? () => router.push({ pathname: '/profile/[id]', params: { id: who.id } }) : undefined} style={{ fontFamily: font.bold, color: color.blush }}>
            {s}
          </Txt>
        );
      })}
    </Txt>
  );
}

function CommentMenu({ c, chain, onClose, onEdit }: { c: Comment | null; chain: Chain; onClose: () => void; onEdit: (c: Comment) => void }) {
  const color = useColors();
  const repo = useRepo();
  const [last, setLast] = useState<Comment | null>(c);
  if (c && c !== last) setLast(c);
  const cm = c ?? last;
  const mine = cm?.author === 'you';
  const starter = chain.starter === 'you';
  return (
    <Sheet visible={!!c} onClose={onClose}>
      {cm ? (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 }}>
            {REACTIONS.map((e) => {
              const on = cm.mine.includes(e);
              return (
                <Press
                  key={e}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`React ${e}`}
                  onPress={() => {
                    repo.toggleCommentReaction(cm.id, e);
                    onClose();
                  }}
                  style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'rgba(255,36,92,0.18)' : color.ink }}>
                  <Txt style={{ fontSize: 24 }}>{e}</Txt>
                </Press>
              );
            })}
          </View>
          <View style={{ height: 1, backgroundColor: color.hairline, marginHorizontal: 20, marginVertical: 6 }} />
          {starter && !cm.parentId ? (
            <SheetRow
              icon={<IconPin size={18} c={color.paper} />}
              label={cm.pinned ? 'Unpin' : 'Pin to the top'}
              detail="As the starter you can pin one comment"
              onPress={() => {
                repo.togglePin(cm.id);
                onClose();
              }}
            />
          ) : null}
          <SheetRow
            icon={<IconLinkCopy size={20} c={color.paper} />}
            label="Copy text"
            onPress={async () => {
              await Clipboard.setStringAsync(cm.text).catch(() => {});
              toast('Copied');
              onClose();
            }}
          />
          {mine ? (
            <SheetRow
              icon={<IconEdit size={20} c={color.paper} />}
              label="Edit"
              detail="Shows as edited"
              onPress={() => {
                onEdit(cm);
                onClose();
              }}
            />
          ) : null}
          {mine ? (
            <SheetRow
              icon={<IconTrash size={20} c={color.blush} />}
              label="Delete"
              detail="Replies to it go too"
              danger
              onPress={() => {
                repo.deleteComment(cm.id);
                onClose();
                toast('Comment deleted');
              }}
            />
          ) : (
            <SheetRow
              icon={<IconFlag size={20} c={color.blush} />}
              label="Report"
              detail="Hidden for you while a person reviews it"
              danger
              onPress={() => {
                onClose();
                router.push({ pathname: '/report', params: { kind: 'comment', id: cm.id, chainId: chain.id } });
                repo.reportComment(cm.id);
              }}
            />
          )}
        </>
      ) : null}
    </Sheet>
  );
}

/** Always dark: this screen sits on footage. */
export default function Comments() {
  return (
    <Dark>
      <CommentsScreen />
    </Dark>
  );
}
