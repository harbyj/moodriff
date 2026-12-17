import { router, useLocalSearchParams } from 'expo-router';
import { Appear } from '@/components/Appear';
import { Grow, Swap } from '@/components/Motion';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { Segmented } from '@/components/Glass';
import { IconSend } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Screen, useTick } from '@/components/Screen';
import { Still } from '@/components/Still';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { countdown, extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** One circle: today's activity, group chat and the memory album. */
export default function CircleScreen() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ex = useExtras();
  const c = ex.circles.find((x) => x.id === id);
  const now = useTick(1000);
  const [tab, setTab] = useState<'today' | 'chat' | 'album'>('today');
  const [text, setText] = useState('');
  if (!c) return null;
  const doneMe = c.activity.done.includes('you');
  return (
    <Screen title={c.name} kicker={`CIRCLE · ${c.members.length} PEOPLE · ENDS IN ${countdown(c.expiresAt - now)}`}>
      <Txt v="body" style={{ paddingHorizontal: 20, marginTop: 6 }}>{c.about}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingTop: 14 }}>
        {c.members.map((m) => (
          <Press key={m} accessibilityRole="link" onPress={() => m !== 'you' && router.push({ pathname: '/profile/[id]', params: { id: m } })} style={{ alignItems: 'center', gap: 4 }}>
            <View style={{ borderRadius: 26, borderWidth: 2, borderColor: c.activity.done.includes(m) ? color.paper : color.w(0.12) }}>
              <Avatar id={m} size={46} />
            </View>
            <Mono size={8}>{PEOPLE[m]?.name}</Mono>
          </Press>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
        <Segmented
          stretch
          tone="solid"
          height={40}
          items={[
            { key: 'today', label: 'Today' },
            { key: 'chat', label: `Chat ${c.messages.length}` },
            { key: 'album', label: `Album ${c.album.length}` },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>

      {tab === 'today' ? (
        <Swap k="today" style={{ padding: 16, gap: 12 }}>
          <Group style={{ padding: 16, gap: 10 }}>
            <Mono size={8}>TODAY’S ACTIVITY</Mono>
            <Txt style={{ fontFamily: font.black, fontSize: 22, lineHeight: 25, letterSpacing: -0.5 }}>{c.activity.title}</Txt>
            <Grow value={c.activity.done.length / c.members.length} fill={color.paper} />
            <Mono size={8}>{`${c.activity.done.length} OF ${c.members.length} DONE · ${c.members.filter((m) => !c.activity.done.includes(m)).map((m) => PEOPLE[m]?.name).join(', ') || 'EVERYONE'} TO GO`}</Mono>
            {doneMe ? (
              <Button tone="outline" height={46} label="Done. It’s in the album" onPress={() => setTab('album')} />
            ) : (
              <Button
                chain
                height={46}
                label="Do it"
                onPress={() => {
                  extras.circleDone(c.id);
                  toast('Added to the album');
                }}
              />
            )}
          </Group>
          <Group>
            <Press accessibilityRole="button" onPress={() => { extras.extendCircle(c.id); toast('Asked the circle to add 2 days'); }} style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ gap: 2 }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 15 }}>Keep it going</Txt>
                <Txt style={{ fontFamily: font.regular, fontSize: 12.5, color: color.smoke }}>Everyone has to agree. Adds 2 days.</Txt>
              </View>
              <Mono size={9} c={color.ash}>+2D</Mono>
            </Press>
          </Group>
        </Swap>
      ) : tab === 'chat' ? (
        <Swap k="chat" style={{ padding: 16, gap: 10 }}>
          {c.messages.map((m) => {
            const mine = m.author === 'you';
            return (
              <Appear key={m.id} y={10} scale={0.97} style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: 8, alignItems: 'flex-end' }}>
                {!mine ? <Avatar id={m.author} size={28} /> : null}
                <View style={{ maxWidth: '76%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: mine ? color.paper : color.w(0.08) }}>
                  {!mine ? <Mono size={8} style={{ marginBottom: 2 }}>{PEOPLE[m.author]?.name}</Mono> : null}
                  <Txt style={{ fontFamily: font.semibold, fontSize: 14.5, lineHeight: 20, color: mine ? color.ink : color.paper }}>{m.text}</Txt>
                </View>
              </Appear>
            );
          })}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            <TextInput value={text} onChangeText={setText} placeholder="Message the circle" placeholderTextColor={color.dim} style={{ flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.semibold, fontSize: 15 }} />
            <Press
              accessibilityRole="button"
              accessibilityLabel="Send"
              disabled={!text.trim()}
              onPress={() => {
                extras.circleSay(c.id, text.trim());
                setText('');
              }}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text.trim() ? color.paper : color.w(0.08), alignItems: 'center', justifyContent: 'center' }}>
              <IconSend c={text.trim() ? color.ink : color.smoke} />
            </Press>
          </View>
        </Swap>
      ) : (
        <Swap k="album" style={{ padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {c.album.map((a, i) => (
            <Appear key={`${a}${i}`} scale={0.88} delay={i * 50} style={{ width: '32.5%' }}>
              <Still id={a} style={{ width: '100%', aspectRatio: 0.75, borderRadius: 12 }} />
            </Appear>
          ))}
          <Txt v="body" style={{ marginTop: 10 }}>When the circle ends, this album stays on everyone’s profile as a memory.</Txt>
        </Swap>
      )}
    </Screen>
  );
}
