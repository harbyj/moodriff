import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Seam } from '@/components/Brand';
import { RoundButton } from '@/components/Buttons';
import { IconSend } from '@/components/Icons';
import { Thumb } from '@/components/Thumb';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain, Conversation, Message } from '@/data/types';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/**
 * A conversation. Chain chats are the talk around one chain: every catch
 * lands in the stream as a link, so the chat and the chain read as one thing.
 */
export default function Chat() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const snap = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const conv = snap.conversations.find((c) => c.id === id);
  const chain = conv?.chainId ? snap.chains.find((c) => c.id === conv.chainId) : undefined;
  const [text, setText] = useState('');
  const list = useRef<FlatList<Message>>(null);

  useEffect(() => {
    if (conv?.unread) repo.markConversationRead(conv.id);
  }, [conv?.unread, conv?.id, repo]);

  const data = useMemo(() => (conv ? [...conv.messages].reverse() : []), [conv]);
  if (!conv) return null;

  const send = () => {
    repo.sendMessage(conv.id, text);
    setText('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.ink }}>
      <Header conv={conv} chain={chain} top={insets.top} />
      <FlatList
        ref={list}
        inverted
        data={data}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 6 }}
        renderItem={({ item, index }) => {
          const prev = data[index + 1];
          return <Bubble m={item} chain={chain} group={conv.kind === 'chain'} showName={!prev || prev.author !== item.author} />;
        }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: insets.bottom + 10, borderTopWidth: 1, borderTopColor: color.hairline }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={conv.kind === 'chain' ? 'Talk to the crew' : `Message ${PEOPLE[conv.with!]?.name}`}
          placeholderTextColor={color.smoke}
          selectionColor={color.red}
          multiline
          style={{ flex: 1, maxHeight: 110, minHeight: 46, borderRadius: 23, backgroundColor: color.w(0.07), borderWidth: 1, borderColor: color.w(0.1), color: color.paper, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, fontFamily: font.semibold, fontSize: 15 }}
        />
        <Press
          accessibilityRole="button"
          accessibilityLabel="Send"
          disabled={!text.trim()}
          onPress={send}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text.trim() ? color.paper : color.panel, alignItems: 'center', justifyContent: 'center' }}>
          <IconSend c={text.trim() ? color.ink : color.smoke} />
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}

function Header({ conv, chain, top }: { conv: Conversation; chain?: Chain; top: number }) {
  const color = useColors();
  const path = chain ? pathOf(chain) : [];
  const people = chain ? [...new Set(chain.links.map((l) => l.author))] : [];
  const p = conv.with ? PEOPLE[conv.with] : undefined;
  return (
    <View style={{ paddingTop: top + 4, paddingHorizontal: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: color.hairline, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <RoundButton onPress={() => router.back()} />
        {p ? (
          <Press accessibilityRole="button" onPress={() => router.push({ pathname: '/profile/[id]', params: { id: p.id } })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar id={p.id} size={36} />
            <View style={{ gap: 2 }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 17 }}>{p.name}</Txt>
              <Mono size={9}>{`@${p.handle} · ${p.city}`}</Mono>
            </View>
          </Press>
        ) : chain ? (
          <View style={{ flex: 1, gap: 2 }}>
            <Txt numberOfLines={1} style={{ fontFamily: font.heavy, fontSize: 17 }}>{chain.title}</Txt>
            <Mono size={9}>{`CREW CHAT · ${people.length} PEOPLE · ${path.length} OF ${chain.length} LINKS`}</Mono>
          </View>
        ) : null}
        {chain ? (
          <Press
            accessibilityRole="button"
            onPress={() => {
              uiStore.setVia(chain.id, undefined);
              router.dismissAll();
              router.navigate('/');
            }}
            style={{ height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: color.paper, justifyContent: 'center' }}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.ink }}>Watch</Txt>
          </Press>
        ) : null}
      </View>
      {chain ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 30, paddingLeft: 4 }}>
          {path.map((l, k) => (
            <View key={l.id} style={{ flexDirection: 'row' }}>
              {k > 0 ? <Seam h={14} /> : null}
              <Thumb link={l} style={{ width: 24, height: 30, borderRadius: 7 }} />
            </View>
          ))}
          {path.length < chain.length ? (
            <>
              <Seam h={14} />
              <View style={{ width: 24, height: 30, borderRadius: 7, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red }} />
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Bubble({ m, chain, group, showName }: { m: Message; chain?: Chain; group: boolean; showName: boolean }) {
  const color = useColors();
  const snap = useSnapshot();
  const linkChain = m.linkId ? (chain ?? snap.chains.find((c) => c.links.some((l) => l.id === m.linkId))) : undefined;
  const link = linkChain?.links.find((l) => l.id === m.linkId);

  if (m.author === 'system') {
    return (
      <Appear y={6} style={{ alignItems: 'center', marginVertical: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 12, paddingLeft: link ? 4 : 12, height: link ? 54 : 30, borderRadius: link ? 16 : 15, backgroundColor: color.w(0.05), borderWidth: 1, borderColor: color.w(0.08) }}>
          {link ? (
            <Thumb link={link} style={{ width: 34, height: 44, borderRadius: 10 }} />
          ) : null}
          <View style={{ gap: 2 }}>
            <Mono c={color.ash} size={9}>{m.text}</Mono>
            {link && linkChain ? <Mono size={8}>{`${PEOPLE[link.author].city} · ${link.duration.toFixed(1)}S`}</Mono> : null}
          </View>
        </View>
      </Appear>
    );
  }
  const mine = m.author === 'you';
  const p = PEOPLE[m.author];
  return (
    <Appear y={8} style={{ flexDirection: 'row', justifyContent: mine ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8 }}>
      {!mine && group ? (
        showName ? (
          <Press onPress={() => router.push({ pathname: '/profile/[id]', params: { id: m.author } })} hapticOn={null}>
            <Avatar id={m.author} size={28} />
          </Press>
        ) : (
          <View style={{ width: 28 }} />
        )
      ) : null}
      <View style={{ maxWidth: '76%', gap: 3 }}>
        {!mine && group && showName ? <Mono size={8} style={{ marginLeft: 4 }}>{`${p?.name} · ${p?.city}`}</Mono> : null}
        <View style={{ paddingHorizontal: 15, paddingVertical: 10, borderRadius: 22, borderBottomRightRadius: mine ? 8 : 22, borderBottomLeftRadius: mine ? 22 : 8, backgroundColor: mine ? color.paper : color.w(0.09) }}>
          <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: mine ? color.ink : color.paper }}>{m.text}</Txt>
        </View>
      </View>
    </Appear>
  );
}
