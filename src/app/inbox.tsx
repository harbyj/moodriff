import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { LinkMark } from '@/components/Brand';
import { RoundButton } from '@/components/Buttons';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { FRIENDS, PEOPLE } from '@/data/mock';
import { useRepo, useSnapshot } from '@/data/store';
import type { Conversation } from '@/data/types';
import { color, font } from '@/theme/tokens';

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}M` : m < 1440 ? `${Math.round(m / 60)}H` : `${Math.round(m / 1440)}D`;
};

/** Chats: the chains you're in, then people. */
export default function Inbox() {
  const snap = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const last = (c: Conversation) => c.messages[c.messages.length - 1];
  const sorted = [...snap.conversations].sort((a, b) => (last(b)?.at ?? 0) - (last(a)?.at ?? 0));
  const chains = sorted.filter((c) => c.kind === 'chain');
  const dms = sorted.filter((c) => c.kind === 'dm');

  const row = (c: Conversation) => {
    const m = last(c);
    const chain = c.chainId ? snap.chains.find((x) => x.id === c.chainId) : undefined;
    const title = chain ? chain.title : PEOPLE[c.with!]?.name;
    const preview = m ? (m.author === 'system' ? m.text : `${m.author === 'you' ? 'You' : PEOPLE[m.author]?.name}: ${m.text}`) : 'Say hello';
    return (
      <Press key={c.id} accessibilityRole="button" scaleTo={0.985} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.hairline }}>
        {chain ? (
          <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: color.panel, alignItems: 'center', justifyContent: 'center' }}>
            <LinkMark width={28} tail />
          </View>
        ) : (
          <Avatar id={c.with!} size={46} />
        )}
        <View style={{ flex: 1, gap: 3 }}>
          <Txt numberOfLines={1} style={{ fontFamily: c.unread ? font.heavy : font.bold, fontSize: 16 }}>{title}</Txt>
          <Txt numberOfLines={1} style={{ fontFamily: font.regular, fontSize: 13, color: c.unread ? color.paper : color.smoke }}>{preview}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <Mono size={9}>{m ? ago(m.at) : ''}</Mono>
          {c.unread ? (
            <View style={{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 10, color: color.ink }}>{c.unread}</Txt>
            </View>
          ) : null}
        </View>
      </Press>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}>
        <View style={{ marginLeft: -8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton onPress={() => router.back()} />
        </View>
        <Txt style={{ marginTop: 8, fontFamily: font.heavy, fontSize: 32, letterSpacing: -1 }}>Chats</Txt>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
          {FRIENDS.concat(['noor', 'sam', 'mateo']).map((id) => (
            <Press key={id} accessibilityRole="button" accessibilityLabel={`Message ${PEOPLE[id].name}`} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: repo.openDM(id) } })} style={{ alignItems: 'center', gap: 6, width: 56 }}>
              <Avatar id={id} size={52} />
              <Txt numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 12, color: color.ash }}>{PEOPLE[id].name}</Txt>
            </Press>
          ))}
        </ScrollView>

        <Mono style={{ marginTop: 22 }}>YOUR CHAINS</Mono>
        {chains.map(row)}
        <Mono style={{ marginTop: 22 }}>PEOPLE</Mono>
        {dms.map(row)}
      </ScrollView>
    </View>
  );
}
