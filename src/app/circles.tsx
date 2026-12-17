import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { IconPlus } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Pills, Screen, Section, useTick } from '@/components/Screen';
import { Sheet } from '@/components/Sheet';
import { Still } from '@/components/Still';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { countdown, extras, useExtras } from '@/lib/extras';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

const CANDIDATES = ['yuna', 'priya', 'lucas', 'amara', 'kenji', 'sofia', 'mateo', 'elif'];

/** Riff Circles: small groups that run for a few days, then become a memory. */
export default function Circles() {
  const color = useColors();
  const ex = useExtras();
  const now = useTick(1000);
  const [make, setMake] = useState(false);
  const [name, setName] = useState('');
  const [who, setWho] = useState<string[]>([]);
  const [days, setDays] = useState('3');
  return (
    <Screen title="Riff Circles" kicker="SMALL GROUPS THAT END ON PURPOSE" right={<GlassPlus onPress={() => setMake(true)} />}>
      <Txt v="body" style={{ paddingHorizontal: 20, marginTop: 8 }}>
        Up to 8 people, a few days, one activity a day. When the timer runs out the chat closes and the album stays.
      </Txt>
      <Section title="Active" note={`${ex.circles.length}`}>
        <View style={{ gap: 10 }}>
          {ex.circles.map((c) => (
            <Press key={c.id} accessibilityRole="button" accessibilityLabel={c.name} onPress={() => router.push({ pathname: '/circle/[id]', params: { id: c.id } })} scaleTo={0.985}>
              <Group style={{ padding: 14, gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Txt style={{ fontFamily: font.black, fontSize: 20, letterSpacing: -0.4 }}>{c.name}</Txt>
                  <Mono size={9} c={c.expiresAt - now < 36 * 3600_000 ? color.blush : color.ash}>{`ENDS IN ${countdown(c.expiresAt - now)}`}</Mono>
                </View>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {c.album.slice(0, 4).map((a) => (
                    <Still key={a} id={a} style={{ flex: 1, height: 84, borderRadius: 12 }} />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row' }}>
                    {c.members.slice(0, 6).map((m, i) => (
                      <View key={m} style={{ marginLeft: i ? -8 : 0, borderRadius: 16, borderWidth: 2, borderColor: color.panel }}>
                        <Avatar id={m} size={28} />
                      </View>
                    ))}
                  </View>
                  <Mono size={8}>{`TODAY: ${c.activity.done.length}/${c.members.length} DONE`}</Mono>
                </View>
              </Group>
            </Press>
          ))}
        </View>
      </Section>
      <View style={{ paddingHorizontal: 16, marginTop: 22 }}>
        <Button chain label="Start a circle" onPress={() => setMake(true)} />
      </View>

      <Sheet visible={make} onClose={() => setMake(false)} title="NEW CIRCLE">
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          <TextInput value={name} onChangeText={setName} placeholder="Name it" placeholderTextColor={color.dim} style={{ height: 48, borderRadius: 16, paddingHorizontal: 14, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.bold, fontSize: 16 }} />
          <Mono size={9}>{`WHO · ${who.length}/7`}</Mono>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {CANDIDATES.map((id) => {
              const on = who.includes(id);
              return (
                <Press key={id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setWho(on ? who.filter((w) => w !== id) : who.length < 7 ? [...who, id] : who)} style={{ alignItems: 'center', gap: 4, opacity: on ? 1 : 0.55 }}>
                  <View style={{ borderRadius: 24, borderWidth: 2, borderColor: on ? color.paper : 'transparent' }}>
                    <Avatar id={id} size={42} />
                  </View>
                  <Mono size={8} c={on ? color.paper : color.smoke}>{PEOPLE[id].name}</Mono>
                </Press>
              );
            })}
          </View>
          <Mono size={9}>HOW LONG</Mono>
          <Pills items={['1', '3', '7'].map((d) => ({ key: d, label: `${d} day${d === '1' ? '' : 's'}` }))} value={days} onChange={setDays} />
          <Button
            chain
            label="Start it"
            disabled={!name.trim() || who.length === 0}
            onPress={() => {
              const id = extras.newCircle(name.trim(), who, Number(days));
              setMake(false);
              setName('');
              setWho([]);
              router.push({ pathname: '/circle/[id]', params: { id } });
            }}
          />
        </View>
      </Sheet>
    </Screen>
  );
}

function GlassPlus({ onPress }: { onPress: () => void }) {
  const color = useColors();
  return (
    <Press accessibilityRole="button" accessibilityLabel="New circle" onPress={onPress} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
      <IconPlus c={color.onRed} />
    </Press>
  );
}
