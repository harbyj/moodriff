import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Appear } from '@/components/Appear';
import { Button } from '@/components/Buttons';
import { IconFlag } from '@/components/Icons';
import { Pop } from '@/components/Motion';
import { Press } from '@/components/Press';
import { Group, Screen, Section, ToggleRow } from '@/components/Screen';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { useSnapshot } from '@/data/store';
import { extras } from '@/lib/extras';
import { uiStore } from '@/lib/ui';
import { font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

const REASONS = [
  ['spam', 'Spam or a scam', 'Fake giveaways, bots, misleading links'],
  ['nudity', 'Nudity or sexual content', ''],
  ['violence', 'Violence or dangerous acts', 'Including stunts that could hurt someone'],
  ['bullying', 'Bullying or harassment', 'Aimed at a person, in the clip or the caption'],
  ['hate', 'Hate speech or symbols', ''],
  ['selfharm', 'Self-harm or suicide', 'We’ll also share support resources'],
  ['minor', 'May involve someone under 18', 'MoodRiff is 18+'],
  ['ip', 'Uses my work without permission', 'Music, footage or art you own'],
  ['other', 'Something else', ''],
] as const;

/** Report a link, chain, person or comment. Anonymous to the person reported. */
export default function Report() {
  const color = useColors();
  const { kind = 'link', id, chainId } = useLocalSearchParams<{ kind?: string; id: string; chainId?: string }>();
  const snap = useSnapshot();
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const chain = snap.chains.find((c) => c.id === (chainId ?? id));
  const author = kind === 'person' ? id : kind === 'link' ? chain?.links.find((l) => l.id === id)?.author : chain?.starter;
  const who = author ? PEOPLE[author] : undefined;
  const [block, setBlock] = useState(false);
  const what = kind === 'person' ? `${who?.name}’s account` : kind === 'chain' ? 'this chain' : kind === 'comment' ? 'this comment' : `${who?.name ?? 'this'}’s link`;

  if (done) {
    return (
      <Screen close footer={<Button tone="paper" label="Done" onPress={() => router.back()} />}>
        <View style={{ alignItems: 'center', paddingHorizontal: 28, marginTop: 60, gap: 12 }}>
          <Pop value="done" to={1.2}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: color.w(0.1), alignItems: 'center', justifyContent: 'center' }}>
              <IconFlag size={38} c={color.paper} />
            </View>
          </Pop>
          <Appear y={10} style={{ alignItems: 'center', gap: 8 }}>
            <Txt style={{ fontFamily: font.black, fontSize: 30, letterSpacing: -0.8, textAlign: 'center' }}>Thanks for telling us</Txt>
            <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: color.ash, textAlign: 'center' }}>
              A person on our team reviews every report, usually within a day. {who?.name ?? 'They'} won’t know it was you. We’ve hidden it for you in the meantime.
            </Txt>
            {block ? <Mono style={{ marginTop: 6 }}>{`YOU BLOCKED ${who?.name?.toUpperCase()}`}</Mono> : null}
          </Appear>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      close
      title={`Report ${what}`}
      kicker="ANONYMOUS"
      footer={
        <Button
          tone="red"
          label="Send report"
          disabled={!reason}
          onPress={() => {
            extras.report(kind, id, reason ?? 'other');
            if (kind === 'chain' || kind === 'link') uiStore.hide(chain?.id ?? id);
            if (block && author && author !== 'you') extras.block(author);
            setDone(true);
          }}
        />
      }>
      <Section title="What’s wrong?">
        <Group>
          {REASONS.map(([k, label, detail], i) => {
            const on = reason === k;
            return (
              <Press key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} scaleTo={0.985} onPress={() => setReason(k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 54, borderBottomWidth: i < REASONS.length - 1 ? 1 : 0, borderBottomColor: color.w(0.06) }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt style={{ fontFamily: font.bold, fontSize: 15 }}>{label}</Txt>
                  {detail ? <Txt style={{ fontFamily: font.regular, fontSize: 12.5, color: color.smoke }}>{detail}</Txt> : null}
                </View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? color.paper : color.w(0.25), alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color.paper }} /> : null}
                </View>
              </Press>
            );
          })}
        </Group>
      </Section>
      {reason ? (
        <Section title="Anything else?" note="OPTIONAL">
          <Group>
            <TextInput value={note} onChangeText={setNote} maxLength={300} multiline placeholder="Add details that help us review it" placeholderTextColor={color.dim} style={{ minHeight: 70, padding: 14, color: color.paper, fontFamily: font.semibold, fontSize: 15 }} />
          </Group>
          {author && author !== 'you' ? (
            <Group style={{ marginTop: 10 }}>
              <ToggleRow label={`Also block ${who?.name}`} detail="Their chains, links and messages stop showing up" on={block} onChange={setBlock} last />
            </Group>
          ) : null}
        </Section>
      ) : null}
    </Screen>
  );
}
