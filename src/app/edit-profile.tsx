import { darkColors } from '@/theme/tokens';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { Glass } from '@/components/Glass';
import { IconPhoto } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Screen, Section } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { useSnapshot } from '@/data/store';
import { stillOf } from '@/data/stills';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const STATUSES = ['Up early, catching everything', 'Pass me something tender', 'Filming nights this week', 'Travelling, slow replies', 'Looking for a circle'];

/** Edit your photo, cover, name, bio, mood status and pinned chain. */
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
  const coverChain = snap.chains.find((c) => c.id === p.cover);
  const coverLink = coverChain?.links.find((l) => l.author === 'you') ?? coverChain?.links[0];
  const coverSrc = p.coverPhoto ? { uri: p.coverPhoto } : coverLink ? stillOf(coverLink) : undefined;
  const choose = async (what: 'photo' | 'cover') => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85, allowsEditing: true, aspect: what === 'photo' ? [1, 1] : [16, 9] });
    if (r.canceled || !r.assets[0]) return;
    setP((cur) => ({ ...cur, [what === 'photo' ? 'photo' : 'coverPhoto']: r.assets[0].uri }));
  };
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
      <View style={{ marginTop: 18, paddingHorizontal: 16 }}>
        <Press accessibilityRole="button" accessibilityLabel="Change cover photo" scaleTo={0.99} onPress={() => choose('cover')} style={{ height: 150, borderRadius: 24, overflow: 'hidden', backgroundColor: darkColors.panel }}>
          {coverSrc ? <Image source={coverSrc} style={{ position: 'absolute', inset: 0 }} contentFit="cover" transition={200} /> : null}
          <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.18)' }} />
          <Dark>
            <Glass radius={16} style={{ position: 'absolute', right: 12, top: 12, height: 32, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <IconPhoto size={15} c={darkColors.paper} />
              <Txt style={{ fontFamily: font.heavy, fontSize: 12, color: darkColors.paper }}>{p.coverPhoto ? 'Change cover' : 'Add cover'}</Txt>
            </Glass>
          </Dark>
        </Press>
        <View style={{ marginTop: -46, marginLeft: 18, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
          <Press accessibilityRole="button" accessibilityLabel="Change profile photo" onPress={() => choose('photo')}>
            <View style={{ padding: 4, borderRadius: 52, backgroundColor: color.ink }}>
              <Avatar id="you" size={92} preview={p.photo ?? null} />
            </View>
            <View style={{ position: 'absolute', right: 2, bottom: 4, width: 32, height: 32, borderRadius: 16, backgroundColor: color.paper, borderWidth: 3, borderColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
              <IconPhoto size={14} c={color.ink} />
            </View>
          </Press>
          <View style={{ flex: 1, paddingBottom: 6, gap: 6 }}>
            <Mono size={8}>TAP TO CHANGE</Mono>
            {p.photo || p.coverPhoto ? (
              <View style={{ flexDirection: 'row', gap: 14 }}>
                {p.photo ? <Txt onPress={() => setP({ ...p, photo: undefined })} style={{ fontFamily: font.bold, fontSize: 13, color: color.smoke }}>Remove photo</Txt> : null}
                {p.coverPhoto ? <Txt onPress={() => setP({ ...p, coverPhoto: undefined })} style={{ fontFamily: font.bold, fontSize: 13, color: color.smoke }}>Remove cover</Txt> : null}
              </View>
            ) : (
              <Txt style={{ fontFamily: font.regular, fontSize: 12.5, lineHeight: 17, color: color.smoke }}>No cover yet? Your pinned chain fills it.</Txt>
            )}
          </View>
        </View>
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
