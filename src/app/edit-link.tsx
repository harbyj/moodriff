import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button } from '@/components/Buttons';
import { Group, Screen, Section, ToggleRow } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import { toast } from '@/lib/ui';
import { darkColors, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

/** Edit your own link: caption and whether people can download it. */
export default function EditLink() {
  const color = useColors();
  const { chainId, linkId } = useLocalSearchParams<{ chainId: string; linkId: string }>();
  const snap = useSnapshot();
  const repo = useRepo();
  const chain = snap.chains.find((c) => c.id === chainId);
  const link = chain?.links.find((l) => l.id === linkId);
  const [caption, setCaption] = useState(link?.caption ?? '');
  const [downloads, setDownloads] = useState(!link?.noDownload);
  if (!chain || !link) return null;
  const k = pathOf(chain).findIndex((l) => l.id === link.id);
  return (
    <Screen
      title="Edit your link"
      kicker={`${chain.title.toUpperCase()}${k >= 0 ? ` · LINK ${String(k + 1).padStart(2, '0')}` : ''}`}
      footer={
        <Button
          tone="paper"
          label="Save changes"
          onPress={() => {
            repo.editLink(chain.id, link.id, { caption, noDownload: !downloads });
            toast('Link updated');
            router.back();
          }}
        />
      }>
      <View style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 16, marginTop: 18 }}>
        <Dark>
          <View style={{ width: 110, height: 150, borderRadius: 18, overflow: 'hidden', backgroundColor: darkColors.panel }}>
            <Thumb link={link} style={{ position: 'absolute', inset: 0 }} />
            <Mono size={8} c={darkColors.paper} style={{ position: 'absolute', left: 8, bottom: 8 }}>{`${link.duration.toFixed(1)}S`}</Mono>
          </View>
        </Dark>
        <View style={{ flex: 1, justifyContent: 'center', gap: 4 }}>
          <Txt style={{ fontFamily: font.black, fontSize: 18 }}>{PEOPLE.you.city}</Txt>
          <Txt style={{ fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.smoke }}>
            The clip stays exactly as filmed, so the chain still cuts together. You can change the words around it.
          </Txt>
        </View>
      </View>
      <Section title="Caption" note={`${caption.length}/80`}>
        <Group>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            maxLength={80}
            multiline
            placeholder="Say something about your link"
            placeholderTextColor={color.dim}
            style={{ minHeight: 80, padding: 14, color: color.paper, fontFamily: font.semibold, fontSize: 16 }}
          />
        </Group>
      </Section>
      <Section title="Settings">
        <Group>
          <ToggleRow label="Allow downloads" detail="People can save your link with the moodriff mark and your name" on={downloads} onChange={setDownloads} last />
        </Group>
      </Section>
    </Screen>
  );
}
