import { darkColors } from '@/theme/tokens';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { Press } from '@/components/Press';
import { Group, Screen, Section } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { useSnapshot } from '@/data/store';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const STATUSES = ['Up early, catching everything', 'Pass me something tender', 'Filming nights this week', 'Travelling, slow replies', 'Looking for a circle'];

/** Edit your name, bio, mood status, cover and pinned chain. */
export default function EditProfile() {
  const color = useColors();
  const ex = useExtras();
  const snap = useSnapshot();
  const [p, setP] = useState(ex.profile);
  const field = (label: string, key: 'name' | 'bio' | 'status' | 'pronouns' | 'site', multiline = false, max = 80) => (
    <View style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.w(0.06) }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Mono size={8}>{label}</Mono>
        <Mono size={8}>{`${p[key].length}/${max}`}</Mono>
      </View>
      <TextInput
        value={p[key]}
        maxLength={max}
        multiline={multiline}
        onChangeText={(t) => setP({ ...p, [key]: t })}
        placeholder={key === 'pronouns' ? 'Optional' : key === 'site' ? 'yoursite.com' : ''}
        placeholderTextColor={color.dim}
        style={{ color: color.paper, fontFamily: font.semibold, fontSize: 16, paddingVertical: 6, minHeight: multiline ? 60 : 36 }}
      />
    </View>
  );
  const pick = snap.chains.filter((c) => c.links.some((l) => l.author === 'you') || c.starter === 'you');
  return (
    <Screen
      title="Edit profile"
      footer={
        <Button
          tone="paper"
          label="Save"
          onPress={() => {
            extras.editProfile(p);
            toast('Profile updated');
            router.back();
          }}
        />
      }>
      <View style={{ alignItems: 'center', marginTop: 18, gap: 10 }}>
        <Avatar id="you" size={88} ring />
        <Press accessibilityRole="button" onPress={() => toast('Your face comes from your latest link. Pick one below')}>
          <Mono size={9} c={color.ash}>CHANGE PHOTO</Mono>
        </Press>
      </View>
      <Section title="About you">
        <Group>
          {field('NAME', 'name', false, 30)}
          {field('BIO', 'bio', true, 120)}
          {field('PRONOUNS', 'pronouns', false, 20)}
          {field('LINK', 'site', false, 60)}
        </Group>
      </Section>
      <Section title="Mood status" note="SHOWS ON YOUR PROFILE FOR 24H">
        <Group>{field('STATUS', 'status', false, 60)}</Group>
        <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {STATUSES.map((s) => (
            <Press key={s} accessibilityRole="button" onPress={() => setP({ ...p, status: s })} style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: p.status === s ? color.paper : color.w(0.08), justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 12, color: p.status === s ? color.ink : color.ash }}>{s}</Txt>
            </Press>
          ))}
        </View>
      </Section>
      <Section title="Pinned chain" note="TOP OF YOUR PROFILE">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {pick.map((c) => {
            const on = p.pinned === c.id;
            const l = c.links.find((x) => x.author === 'you') ?? c.links[0];
            return (
              <Dark>
<Press key={c.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setP({ ...p, pinned: on ? undefined : c.id, cover: c.id })} style={{ width: 120, height: 170, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: on ? darkColors.paper : 'transparent', backgroundColor: darkColors.panel }}>
                {l ? <Thumb link={l} style={{ position: 'absolute', inset: 0 }} /> : null}
                <View style={{ position: 'absolute', left: 8, right: 8, bottom: 8 }}>
                  <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 13, lineHeight: 15, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 8 }}>{c.title}</Txt>
                </View>
              </Press>
</Dark>
            );
          })}
        </ScrollView>
      </Section>
    </Screen>
  );
}
