import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef } from 'react';
import { ScrollView, Share, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Wordmark } from '@/components/Brand';
import { Button, RoundButton } from '@/components/Buttons';
import { IconPlay } from '@/components/Icons';
import { MediaView } from '@/components/Media';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, timecode, useChain } from '@/data/store';
import { captureToPhotos } from '@/lib/save';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';

const CONTINENT: Record<string, string> = {
  Doha: 'Asia',
  'Mexico City': 'North America',
  London: 'Europe',
  Lisbon: 'Europe',
  Seoul: 'Asia',
  'São Paulo': 'South America',
  Lagos: 'Africa',
  Istanbul: 'Europe',
  Nairobi: 'Africa',
  Berlin: 'Europe',
  Mumbai: 'Asia',
  Osaka: 'Asia',
  'Buenos Aires': 'South America',
};

/** A finished chain: end credits, ready to export. */
export default function Wrapped() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chain = useChain(id);
  const insets = useSafeAreaInsets();
  const card = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const path = useMemo(() => (chain ? pathOf(chain) : []), [chain]);
  if (!chain || !path.length) return null;
  const total = path.reduce((a, l) => a + l.duration, 0);
  const cities = new Set(path.map((l) => PEOPLE[l.author].city));
  const continents = new Set([...cities].map((c) => CONTINENT[c] ?? c));
  const last = path[path.length - 1];
  const words = chain.title.split(' ');
  const mid = Math.ceil(words.length / 2);

  const share = (where: string) =>
    Share.share({
      message: `“${chain.title}”: ${path.length} people, ${cities.size} cities, one chain. Made on moodriff. https://moodriff.app/c/${chain.id}${where ? `?via=${where}` : ''}`,
    });

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={{ height: 330 + insets.top, overflow: 'hidden' }}>
          <MediaView media={last.media} still={0.6} />
          <LinearGradient
            colors={['rgba(21,20,25,0.55)', color.ink]}
            locations={[0, 0.92]}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
          <View
            style={{
              position: 'absolute',
              top: insets.top + 6,
              left: 12,
              right: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <RoundButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
            <Mono c={color.ash}>{`FINISHED · ${timecode(total)}`}</Mono>
          </View>
        </View>
        <View ref={card} collapsable={false} style={{ marginTop: -170, paddingTop: 16, paddingBottom: 18, backgroundColor: color.ink }}>
          <Appear duration={600} style={{ alignItems: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Mono c={color.ash}>A</Mono>
              <Wordmark size={18} />
              <Mono c={color.ash}>CHAIN</Mono>
            </View>
            <Txt style={{ fontFamily: font.heavy, fontSize: 44, lineHeight: 44, letterSpacing: -1.5, textAlign: 'center' }}>
              {`${words.slice(0, mid).join(' ')}\n${words.slice(mid).join(' ')}`}
            </Txt>
            <Mono size={9}>{`${path.length} LINKS · ${cities.size} CITIES · ${continents.size} CONTINENTS`}</Mono>
          </Appear>

          <View style={{ marginTop: 26, paddingHorizontal: 28, flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
            {path.map((l, k) => {
              const p = PEOPLE[l.author];
              return (
                <Appear key={l.id} y={14} delay={500 + k * 140} duration={500} style={{ width: '50%' }}>
                  <Press
                    accessibilityRole="link"
                    hapticOn={null}
                    onPress={() => router.push({ pathname: '/profile/[id]', params: { id: l.author } })}
                    style={{ alignItems: 'center', gap: 2 }}>
                    <Mono size={8} style={{ letterSpacing: 1.1 }}>{`LINK ${pad2(k + 1)}${k === 0 ? ' · STARTER' : ''}`}</Mono>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 19, letterSpacing: -0.4, color: l.author === 'you' ? color.blush : color.paper }}>
                      {p.name}
                    </Txt>
                    <Mono c={color.ash} size={9}>
                      {l.author === 'you' ? 'LISBON' : p.city}
                    </Mono>
                  </Press>
                </Appear>
              );
            })}
          </View>

          <View style={{ marginTop: 26, marginHorizontal: 20, height: 16, flexDirection: 'row', gap: 3 }}>
            {path.map((l) => (
              <View key={l.id} style={{ flex: l.duration, borderRadius: 3, backgroundColor: l.author === 'you' ? color.red : l.tone }} />
            ))}
          </View>
        </View>

        <View style={{ marginTop: 16, marginHorizontal: 20, flexDirection: 'row', gap: 8 }}>
          {['WhatsApp', 'Stories', 'TikTok', 'Save'].map((s) => (
            <Press
              key={s}
              accessibilityRole="button"
              accessibilityLabel={s === 'Save' ? 'Save the credits to Photos' : `Export to ${s}`}
              onPress={() => (s === 'Save' ? captureToPhotos(card.current, 'Credits saved to Photos') : share(s.toLowerCase()))}
              style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: color.rule, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.bold, fontSize: 12 }}>{s}</Txt>
            </Press>
          ))}
        </View>
        <Press
          accessibilityRole="button"
          onPress={() => {
            uiStore.setVia(chain.id, undefined);
            router.dismissAll();
            router.navigate('/');
          }}
          style={{ marginTop: 14, alignSelf: 'center', height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconPlay size={12} c={color.ash} />
          <Txt style={{ fontFamily: font.semibold, fontSize: 14, color: color.ash }}>Play the whole chain</Txt>
        </Press>
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
        <Button tone="paper" label="Start a sequel" onPress={() => router.push('/start')} />
      </View>
    </View>
  );
}
