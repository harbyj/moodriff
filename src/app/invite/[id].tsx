import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { Share, View } from 'react-native';

import { LinkMark, Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { IconLinkCopy, IconShare } from '@/components/Icons';
import { QR } from '@/components/QR';
import { Screen } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, useChain } from '@/data/store';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** Invite card: a link and QR code that open the chain on its open slot. */
export default function Invite() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const chain = useChain(id);
  if (!chain) return null;
  const path = pathOf(chain);
  const url = `https://moodriff.app/c/${chain.id}?slot=${path.length + 1}`;
  const last = path[path.length - 1];
  return (
    <Screen
      close
      footer={
        <View style={{ gap: 10 }}>
          <Button chain label="Share invite" onPress={() => Share.share({ message: `Catch link ${pad2(path.length + 1)} of “${chain.title}” on moodriff: ${url}` })} icon={<IconShare size={18} c={color.paper} />} />
          <Button
            tone="outline"
            label="Copy link"
            icon={<IconLinkCopy size={18} c={color.paper} />}
            onPress={async () => {
              await Clipboard.setStringAsync(url);
              toast('Invite link copied');
            }}
          />
        </View>
      }>
      <View style={{ alignItems: 'center', marginTop: 18, paddingHorizontal: 24 }}>
        <View style={{ width: '100%', borderRadius: 30, overflow: 'hidden', backgroundColor: color.paper, padding: 22, alignItems: 'center', gap: 14 }}>
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 52, height: 70, borderRadius: 12, overflow: 'hidden', backgroundColor: color.panel }}>{last ? <Thumb link={last} style={{ position: 'absolute', inset: 0 }} /> : null}</View>
            <View style={{ flex: 1, gap: 3 }}>
              <Mono size={8} c={color.dim}>{`${PEOPLE[chain.starter]?.name?.toUpperCase()} INVITES YOU`}</Mono>
              <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 19, lineHeight: 21, color: color.ink }}>{chain.title}</Txt>
            </View>
          </View>
          <QR value={url} size={210} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.red }}>
            <LinkMark width={20} first={color.onRed} second={color.night} tail={false} />
            <Mono size={9} c={color.onRed}>{`LINK ${pad2(path.length + 1)} IS YOURS`}</Mono>
          </View>
        </View>
        <View style={{ marginTop: 22, alignItems: 'center', gap: 6 }}>
          <Wordmark size={22} />
          <Mono size={8}>SCAN WITH ANY CAMERA</Mono>
        </View>
      </View>
    </Screen>
  );
}
