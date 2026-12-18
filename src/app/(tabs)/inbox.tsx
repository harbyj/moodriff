import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Glass } from '@/components/Glass';
import { IconSearch } from '@/components/Icons';
import { useNavHeight } from '@/components/NavBar';
import { Thumb } from '@/components/Thumb';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { FRIENDS, PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Conversation } from '@/data/types';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

const ONLINE = new Set(['sam', 'priya', 'yuna', 'kenji']);

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}M` : m < 1440 ? `${Math.round(m / 60)}H` : `${Math.round(m / 1440)}D`;
};

/** Inbox: crew chats for the chains you're in, then people. */
export default function Inbox() {
  const color = useColors();
  const snap = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const navH = useNavHeight();
  const last = (c: Conversation) => c.messages[c.messages.length - 1];
  const sorted = [...snap.conversations].sort((a, b) => (last(b)?.at ?? 0) - (last(a)?.at ?? 0));
  const chains = sorted.filter((c) => c.kind === 'chain');
  const dms = sorted.filter((c) => c.kind === 'dm');

  const row = (c: Conversation, k: number, all: Conversation[]) => {
    const m = last(c);
    const chain = c.chainId ? snap.chains.find((x) => x.id === c.chainId) : undefined;
    const title = chain ? chain.title : PEOPLE[c.with!]?.name;
    const preview = m ? (m.author === 'system' ? m.text : `${m.author === 'you' ? 'You' : PEOPLE[m.author]?.name}: ${m.text}`) : 'Say hello';
    return (
      <Press key={c.id} accessibilityRole="button" scaleTo={0.985} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: k < all.length - 1 ? 1 : 0, borderBottomColor: color.w(0.07) }}>
        {chain ? (
          <Thumb link={pathOf(chain)[pathOf(chain).length - 1] ?? chain.links[0]} style={{ width: 46, height: 46, borderRadius: 15 }} />
        ) : (
          <View>
            <Avatar id={c.with!} size={46} />
            {ONLINE.has(c.with!) ? <View style={{ position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#3DDC84', borderWidth: 2.5, borderColor: color.panel }} /> : null}
          </View>
        )}
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Txt numberOfLines={1} style={{ flexShrink: 1, fontFamily: c.unread ? font.heavy : font.bold, fontSize: 16 }}>{title}</Txt>
            {c.with ? <Verified id={c.with} size={14} /> : null}
          </View>
          <Txt numberOfLines={1} style={{ fontFamily: font.regular, fontSize: 13, color: c.unread ? color.paper : color.smoke }}>{preview}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <Mono size={9}>{m ? ago(m.at) : ''}</Mono>
          {c.unread ? (
            <View style={{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 10, color: color.onRed }}>{c.unread}</Txt>
            </View>
          ) : null}
        </View>
      </Press>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: navH + 24 }}>
        <Txt style={{ marginLeft: 4, fontFamily: font.black, fontSize: 34, letterSpacing: -1.1 }}>Inbox</Txt>
        <Glass tone="solid" radius={22} style={{ marginTop: 14, height: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }}>
          <IconSearch size={18} c={color.smoke} />
          <Txt style={{ fontFamily: font.semibold, fontSize: 15, color: color.smoke }}>Search people and chains</Txt>
        </Glass>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16, marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}>
          {FRIENDS.concat(['noor', 'sam', 'mateo']).map((id) => (
            <Press key={id} accessibilityRole="button" accessibilityLabel={`Message ${PEOPLE[id].name}`} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: repo.openDM(id) } })} style={{ alignItems: 'center', gap: 6, width: 56 }}>
              <Avatar id={id} size={56} ring={FRIENDS.includes(id)} />
              <Txt numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 12, color: color.ash }}>{PEOPLE[id].name}</Txt>
            </Press>
          ))}
        </ScrollView>

        <Mono style={{ marginTop: 24, marginLeft: 6, marginBottom: 8 }}>CREW CHATS</Mono>
        <Glass tone="solid" radius={24}>{chains.map(row)}</Glass>
        <Mono style={{ marginTop: 24, marginLeft: 6, marginBottom: 8 }}>PEOPLE</Mono>
        <Glass tone="solid" radius={24}>{dms.map(row)}</Glass>
      </ScrollView>
    </View>
  );
}
