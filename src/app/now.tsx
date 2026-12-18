import { router } from 'expo-router';
import { Pulse } from '@/components/Motion';
import { useState } from 'react';
import { View } from 'react-native';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { Group, Pills, Screen, Section, useTick } from '@/components/Screen';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { useRepo } from '@/data/store';
import type { Vibe } from '@/data/types';
import { localTime } from '@/lib/cities';
import { countdown, extras, useExtras, VIBES } from '@/lib/extras';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

const AROUND = ['sofia', 'kenji', 'priya', 'jonas'];

/**
 * Riff Now: say you are free for a while and what you feel like. People who
 * are free at the same time and opted in can match with you. It switches itself off.
 */
export default function RiffNow() {
  const color = useColors();
  const ex = useExtras();
  const repo = useRepo();
  const now = useTick(1000);
  const n = ex.now;
  const on = n.on && n.until > now;
  const [vibe, setVibe] = useState<Vibe>('create');
  const [mins, setMins] = useState('30');
  const match = n.matched ? PEOPLE[n.matched] : undefined;

  return (
    <Screen
      title={on ? 'You’re around' : 'Free right now?'}
      kicker="RIFF NOW · SHORT-LIVED, OPT-IN"
      footer={
        on ? (
          <Button tone="outline" label="Go quiet" onPress={() => extras.stopNow()} />
        ) : (
          <Button chain label={`I’m free for ${mins} min`} onPress={() => extras.goNow(vibe, Number(mins))} />
        )
      }>
      {on ? (
        <View style={{ alignItems: 'center', marginTop: 24, gap: 6 }}>
          <Pulse size={130} color={color.red} rings={3} period={2400}>
            <View style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
              <Avatar id="you" size={100} />
            </View>
          </Pulse>
          <Txt style={{ marginTop: 10, fontFamily: font.mono, fontSize: 28, color: color.paper }}>{countdown(n.until - now)}</Txt>
          <Mono size={9}>{`${VIBES.find((v) => v.key === n.vibe)?.label.toUpperCase()} · VISIBLE TO PEOPLE WHO OPTED IN`}</Mono>
        </View>
      ) : (
        <>
          <Txt v="body" style={{ paddingHorizontal: 20, marginTop: 8 }}>Nobody sees you here unless you switch it on. It turns itself off when the time is up.</Txt>
          <Section title="I feel like">
            <Pills items={VIBES.filter((v) => v.key !== 'random').map((v) => ({ key: v.key, label: v.label }))} value={vibe} onChange={setVibe} />
          </Section>
          <Section title="For">
            <Pills items={['15', '30', '60'].map((m) => ({ key: m, label: `${m} min` }))} value={mins} onChange={setMins} />
          </Section>
        </>
      )}

      {on && match ? (
        <Appear y={16} spring style={{ paddingHorizontal: 16, marginTop: 24 }}>
          <Group style={{ padding: 16, gap: 12 }}>
            <Mono size={8} c={color.blush}>MATCHED · ALSO FREE, SAME MOOD</Mono>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar id={match.id} size={52} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 20 }}>{match.name}</Txt><Verified id={match.id} size={17} /></View>
                <Mono size={8}>{`${match.city} · ${localTime(match.city, now)} · FREE ${Math.round((n.until - now) / 60000)} MIN`}</Mono>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button style={{ flex: 1 }} height={44} chain label="Riff together" onPress={() => router.push('/start')} />
              <Button style={{ flex: 1 }} height={44} tone="outline" label="Say hi" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: repo.openDM(match.id) } })} />
            </View>
          </Group>
        </Appear>
      ) : null}

      <Section title="Around now" note={on ? 'OPTED IN' : 'SWITCH ON TO SEE'}>
        <Group>
          {AROUND.map((id, i) => (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, opacity: on ? 1 : 0.35, borderBottomWidth: i === AROUND.length - 1 ? 0 : 1, borderBottomColor: color.w(0.06) }}>
              <Avatar id={id} size={36} />
              <View style={{ flex: 1 }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 15 }}>{on ? PEOPLE[id].name : 'Someone'}</Txt>
                <Mono size={8}>{on ? `${PEOPLE[id].city} · ${VIBES[i + 1].label}` : 'HIDDEN'}</Mono>
              </View>
              {on ? (
                <Pulse size={16} color="#3DDC84" rings={1} period={1600 + i * 300}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#3DDC84' }} />
                </Pulse>
              ) : (
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.dim }} />
              )}
            </View>
          ))}
        </Group>
      </Section>
    </Screen>
  );
}
