import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef } from 'react';
import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Wordmark } from '@/components/Brand';
import { Button, RoundButton } from '@/components/Buttons';
import { IconPlay } from '@/components/Icons';
import { Avatar } from '@/components/Avatar';
import { Glass, GlassChip } from '@/components/Glass';
import { Thumb } from '@/components/Thumb';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pad2, pathOf, timecode, useChain } from '@/data/store';
import { captureToPhotos } from '@/lib/save';
import { CONTINENT } from '@/lib/cities';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';



/** A finished chain: end credits, ready to export. */
function WrappedScreen() {
  const color = useColors();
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
          <Thumb link={last} still={0.6} style={{ position: 'absolute', inset: 0 }} />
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
            <GlassChip style={{ height: 30, borderRadius: 15 }}>
              <Mono c={color.paper}>{`FINISHED · ${timecode(total)}`}</Mono>
            </GlassChip>
          </View>
        </View>
        <View ref={card} collapsable={false} style={{ marginTop: -170, paddingTop: 16, paddingBottom: 18, backgroundColor: color.ink }}>
          <Appear duration={600} style={{ alignItems: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Mono c={color.ash}>A</Mono>
              <Wordmark size={18} />
              <Mono c={color.ash}>CHAIN</Mono>
            </View>
            <Txt style={{ fontFamily: font.black, fontSize: 46, lineHeight: 46, letterSpacing: -1.6, textAlign: 'center' }}>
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
                    style={{ alignItems: 'center', gap: 3 }}>
                    <Avatar id={l.author} size={34} />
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

          <View style={{ marginTop: 26, marginHorizontal: 20, height: 40, flexDirection: 'row', gap: 3 }}>
            {path.map((l) => (
              <Thumb key={l.id} link={l} style={{ flex: l.duration, borderRadius: 8, borderWidth: l.author === 'you' ? 2 : 0, borderColor: color.red }} />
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
              style={{ flex: 1 }}>
              <Glass tone="solid" radius={20} style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.heavy, fontSize: 12 }}>{s}</Txt>
              </Glass>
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
          <IconPlay size={12} c={color.paper} />
          <Txt style={{ fontFamily: font.heavy, fontSize: 14 }}>Play the whole chain</Txt>
        </Press>
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
        <Button tone="paper" label="Start a sequel" onPress={() => router.push('/start')} />
      </View>
    </View>
  );
}

/** Always dark: this screen sits on footage. */
export default function Wrapped() {
  return (
    <Dark>
      <WrappedScreen />
    </Dark>
  );
}
