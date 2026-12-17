import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkMark } from '@/components/Brand';
import { Button, Chip, Radio, RoundButton } from '@/components/Buttons';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { useRepo } from '@/data/store';
import type { Mood } from '@/data/types';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

const MOODS: Mood[] = ['Playful', 'Tender', 'Chaotic', 'Late night'];
const DEFAULTS = {
  chain: 'Pass the red cup. Catch it on your left, pass it on your right.',
  collection: 'The view from where you are sitting right now',
} as const;

/** Two decisions: what kind of thing, and the invitation. Everything else has a default. */
export default function Start() {
  const color = useColors();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const [fmt, setFmt] = useState<'chain' | 'collection'>('chain');
  const [text, setText] = useState<string>(DEFAULTS.chain);
  const [n, setN] = useState(8);
  const [mood, setMood] = useState<Mood>('Playful');
  const [who, setWho] = useState<'friends' | 'anyone'>('friends');
  const photo = fmt === 'collection';

  const go = () => {
    if (photo) {
      router.replace('/daily');
      return;
    }
    const c = repo.createChain({ format: fmt, invitation: text.trim(), length: n, mood, who });
    router.replace({ pathname: '/camera', params: { chainId: c.id, parentId: 'none' } });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: Platform.OS === 'ios' ? 14 : insets.top + 6, paddingHorizontal: 20, paddingBottom: 120 }}>
        <View style={{ marginLeft: -8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton kind="close" onPress={() => router.back()} />
          <View />
        </View>
        <Txt style={{ marginTop: 10, fontFamily: font.black, fontSize: 34, letterSpacing: -1.1 }}>Start something</Txt>

        <View style={{ marginTop: 14, padding: 4, borderRadius: 22, backgroundColor: color.w(0.07), flexDirection: 'row', gap: 4 }}>
          {(
            [
              ['chain', 'Chain', 'VIDEO · PASS IT ON'],
              ['collection', 'Collection', 'PHOTOS · ONE PROMPT'],
            ] as const
          ).map(([k, label, sub]) => {
            const on = fmt === k;
            return (
              <Press
                key={k}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setFmt(k);
                  if (text === DEFAULTS.chain || text === DEFAULTS.collection) setText(DEFAULTS[k]);
                }}
                style={{ flex: 1, height: 58, borderRadius: 18, backgroundColor: on ? color.paper : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <Txt style={{ fontFamily: font.black, fontSize: 15, color: on ? color.ink : color.ash }}>{label}</Txt>
                <Mono size={9} c={on ? color.ink : color.ash} style={{ opacity: 0.75 }}>{sub}</Mono>
              </Press>
            );
          })}
        </View>

        <View style={{ marginTop: 18, flexDirection: 'row', gap: 12 }}>
          <Press
            accessibilityRole="button"
            accessibilityLabel={photo ? 'Add first photo' : 'Record opener'}
            hapticOn="thud"
            onPress={go}
            style={{ width: 108, height: 144, borderRadius: 24, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red, backgroundColor: 'rgba(255,36,92,0.07)', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 22, height: 22, borderRadius: photo ? 5 : 11, backgroundColor: color.red }} />
            </View>
            <Txt style={{ fontFamily: font.bold, fontSize: 12 }}>{photo ? 'Add first photo' : 'Record opener'}</Txt>
          </Press>
          <View style={{ flex: 1, gap: 6 }}>
            <Mono>{photo ? 'THE PROMPT' : 'THE INVITATION'}</Mono>
            <TextInput
              accessibilityLabel="The invitation"
              value={text}
              onChangeText={(t) => setText(t.slice(0, 80))}
              multiline
              placeholder={photo ? 'Something red on your street' : 'What should everyone do?'}
              placeholderTextColor={color.smoke}
              selectionColor={color.red}
              style={{ flex: 1, borderWidth: 1, borderColor: color.w(0.1), borderRadius: 20, backgroundColor: color.w(0.06), color: color.paper, paddingHorizontal: 14, paddingTop: 12, fontFamily: font.semibold, fontSize: 15, lineHeight: 20, textAlignVertical: 'top' }}
            />
            <Mono size={9} style={{ alignSelf: 'flex-end' }}>{`${text.length} / 80`}</Mono>
          </View>
        </View>

        <View style={{ marginTop: 14, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 22, backgroundColor: color.w(0.06), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 3 }}>
            <Mono>{photo ? 'OPEN FOR' : 'LENGTH'}</Mono>
            <Txt style={{ fontFamily: font.bold, fontSize: 15 }}>{photo ? '24 hours' : `${n} links · about ${Math.round(n * 4)}s`}</Txt>
          </View>
          {!photo ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Stepper label="−" a11y="Fewer links" onPress={() => setN(Math.max(3, n - 1))} />
              <View style={{ flexDirection: 'row', gap: 3 }}>
                {Array.from({ length: 12 }).map((_, k) => (
                  <View key={k} style={{ width: 4, height: 14, borderRadius: 2, backgroundColor: k < n ? color.paper : color.w(0.14) }} />
                ))}
              </View>
              <Stepper label="+" a11y="More links" onPress={() => setN(Math.min(12, n + 1))} />
            </View>
          ) : null}
        </View>

        <View style={{ marginTop: 16, gap: 8 }}>
          <Mono>MOOD</Mono>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {MOODS.map((m) => (
              <Chip key={m} label={m} on={mood === m} onPress={() => setMood(m)} />
            ))}
          </View>
        </View>

        {!photo ? (
          <View style={{ marginTop: 18 }}>
            <Mono>WHO CATCHES FIRST</Mono>
            {(
              [
                ['friends', 'Friends you pick, then everyone', 'They get 24 hours each. Then it opens up.'],
                ['anyone', 'Anyone, right away', 'Good for big prompts. Busier, less personal.'],
              ] as const
            ).map(([k, t, s]) => (
              <Press key={k} accessibilityRole="radio" accessibilityState={{ checked: who === k }} onPress={() => setWho(k)} scaleTo={0.985} style={{ marginTop: 8, padding: 14, borderRadius: 22, backgroundColor: who === k ? color.w(0.1) : color.w(0.04), borderWidth: 1, borderColor: who === k ? color.w(0.3) : 'transparent', flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Radio on={who === k} />
                <View style={{ gap: 2 }}>
                  <Txt style={{ fontFamily: font.heavy, fontSize: 15 }}>{t}</Txt>
                  <Txt style={{ fontFamily: font.regular, fontSize: 12, color: color.smoke }}>{s}</Txt>
                </View>
              </Press>
            ))}
            <View style={{ marginTop: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <LinkMark width={24} tail={false} />
              <Txt style={{ flex: 1, fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: color.ash }}>
                You pick <Txt style={{ fontFamily: font.bold, fontSize: 12 }}>The Cut</Txt> as links come in. Other takes stay one tap away.
              </Txt>
            </View>
          </View>
        ) : null}
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
        <Button label={photo ? 'Post the prompt' : 'Record the opener'} onPress={go} disabled={text.trim().length < 4} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Stepper({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  const color = useColors();
  return (
    <Press accessibilityRole="button" accessibilityLabel={a11y} onPress={onPress} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color.w(0.1), alignItems: 'center', justifyContent: 'center' }}>
      <Txt style={{ fontFamily: font.bold, fontSize: 20, lineHeight: 22 }}>{label}</Txt>
    </Press>
  );
}
