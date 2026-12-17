import { useEffect, useState } from 'react';
import { Breathe } from '@/components/Motion';
import { TextInput, View } from 'react-native';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { IconHourglass, IconLock } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Pills, Screen, Section, useTick } from '@/components/Screen';
import { Sheet } from '@/components/Sheet';
import { Still } from '@/components/Still';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { countdown, extras, useExtras, type Capsule } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

const WHEN: Record<string, number> = { week: 7, month: 30, year: 365 };
const PICK = ['you-standin', 'rc-noor', 'rc-mateo', 'rc-sam', 'red-cup-later-yuna', 'dw-kenji'];

/** Time Capsules: seal links and a note, choose who opens it and when. */
export default function Capsules() {
  const color = useColors();
  const ex = useExtras();
  const now = useTick(1000);
  const [make, setMake] = useState(false);
  const [open, setOpen] = useState<Capsule | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [when, setWhen] = useState('year');
  const [clips, setClips] = useState<string[]>(['you-standin']);
  const [to, setTo] = useState<string[]>(['yuna']);

  return (
    <Screen title="Time capsules" kicker="SEAL IT NOW, OPEN IT LATER" footer={<Button chain label="Seal a capsule" onPress={() => setMake(true)} />}>
      <View style={{ padding: 16, gap: 10 }}>
        {ex.capsules.map((c) => {
          const ready = c.opensAt <= now;
          return (
            <Press key={c.id} accessibilityRole="button" accessibilityLabel={c.title} onPress={() => (ready ? (extras.openCapsule(c.id), setOpen(c)) : toast(`Sealed. Opens in ${countdown(c.opensAt - now)}`))} scaleTo={0.985}>
              <Group style={{ padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                <View style={{ width: 64, height: 84, borderRadius: 14, overflow: 'hidden', backgroundColor: color.panel }}>
                  <Still id={c.linkIds[0]} blur={c.opened ? 0 : 30} style={{ position: 'absolute', inset: 0 }} />
                  {!c.opened ? (
                    <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
                      {ready ? <IconHourglass c={color.paper} /> : <IconLock c={color.paper} />}
                    </View>
                  ) : null}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt style={{ fontFamily: font.black, fontSize: 17, lineHeight: 20 }}>{c.title}</Txt>
                  <Mono size={8}>{`FROM ${PEOPLE[c.from]?.name} · TO ${c.to.map((t) => PEOPLE[t]?.name).join(', ')}`}</Mono>
                  {c.opened ? (
                    <Mono size={9} c={color.ash}>OPENED</Mono>
                  ) : ready ? (
                    <Breathe amount={0.06} period={1300} style={{ alignSelf: 'flex-start' }}>
                      <View style={{ height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: color.red, justifyContent: 'center' }}>
                        <Mono size={8} c={color.onRed}>READY TO OPEN</Mono>
                      </View>
                    </Breathe>
                  ) : (
                    <Mono size={11} c={color.paper}>{countdown(c.opensAt - now)}</Mono>
                  )}
                </View>
              </Group>
            </Press>
          );
        })}
      </View>

      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open?.title.toUpperCase()}>
        {open ? (
          <Appear scale={0.94} spring style={{ paddingHorizontal: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {open.linkIds.map((l) => (
                <Still key={l} id={l} style={{ flex: 1, height: 150, borderRadius: 14 }} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Avatar id={open.from} size={32} />
              <Txt style={{ flex: 1, fontFamily: font.semibold, fontSize: 15, lineHeight: 21 }}>{`“${open.note}”`}</Txt>
            </View>
            <Mono size={8}>{`SEALED ${Math.round((Date.now() - open.madeAt) / 86400000)} DAYS AGO`}</Mono>
          </Appear>
        ) : null}
      </Sheet>

      <Sheet visible={make} onClose={() => setMake(false)} title="SEAL A CAPSULE">
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <TextInput value={title} onChangeText={setTitle} placeholder="Call it something" placeholderTextColor={color.dim} style={inputStyle} />
          <TextInput value={note} onChangeText={setNote} placeholder="A note for when it opens" placeholderTextColor={color.dim} multiline style={[inputStyle, { height: 70, paddingTop: 12 }]} />
          <Mono size={9}>{`CLIPS · ${clips.length}`}</Mono>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {PICK.map((p) => {
              const on = clips.includes(p);
              return (
                <Press key={p} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setClips(on ? clips.filter((c) => c !== p) : [...clips, p])} style={{ flex: 1, height: 64, borderRadius: 10, overflow: 'hidden', borderWidth: 2, borderColor: on ? color.paper : 'transparent', opacity: on ? 1 : 0.5 }}>
                  <Still id={p} style={{ position: 'absolute', inset: 0 }} />
                </Press>
              );
            })}
          </View>
          <Mono size={9}>OPENS IN</Mono>
          <Pills items={[{ key: 'week', label: 'A week' }, { key: 'month', label: 'A month' }, { key: 'year', label: 'A year' }]} value={when} onChange={setWhen} />
          <Mono size={9}>FOR</Mono>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {['yuna', 'priya', 'lucas', 'amara', 'noor'].map((id) => {
              const on = to.includes(id);
              return (
                <Press key={id} accessibilityRole="button" accessibilityLabel={PEOPLE[id].name} accessibilityState={{ selected: on }} onPress={() => setTo(on ? to.filter((t) => t !== id) : [...to, id])} style={{ opacity: on ? 1 : 0.45, borderRadius: 22, borderWidth: 2, borderColor: on ? color.paper : 'transparent' }}>
                  <Avatar id={id} size={40} />
                </Press>
              );
            })}
          </View>
          <Button
            chain
            label="Seal it"
            disabled={!title.trim() || clips.length === 0}
            onPress={() => {
              extras.seal({ title: title.trim(), note: note.trim() || 'Hello from the past.', linkIds: clips, to: to.length ? to : ['you'], opensAt: Date.now() + WHEN[when] * 86400000 });
              setMake(false);
              setTitle('');
              setNote('');
              toast('Sealed. Nobody can open it early, not even you');
            }}
          />
        </View>
      </Sheet>
      <Section title="How it works">
        <Txt v="body" style={{ paddingHorizontal: 4 }}>Pick clips and a note. Choose who it is for and when it opens. Until then it is locked for everyone, including you.</Txt>
      </Section>
      <Ticker />
    </Screen>
  );
}

const inputStyle = { height: 48, borderRadius: 16, paddingHorizontal: 14, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.bold, fontSize: 15 } as const;

/** Nudge the screen to re-read capsules that have just become ready. */
function Ticker() {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);
  return null;
}
