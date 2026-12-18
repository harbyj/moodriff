import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Radio, RoundButton } from '@/components/Buttons';
import { IconPlay } from '@/components/Icons';
import { GlassChip } from '@/components/Glass';
import { Thumb } from '@/components/Thumb';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { childrenOf, pathOf, timecode, useChain } from '@/data/store';
import type { Link } from '@/data/types';
import { uiStore, useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

/** Where a chain splits: The Cut and every other take, on two tracks. */
function TakesScreen() {
  const color = useColors();
  const { chainId, after } = useLocalSearchParams<{ chainId: string; after: string }>();
  const chain = useChain(chainId);
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const at = Number(after ?? 0);
  const base = useMemo(() => (chain ? pathOf(chain, ui.via[chain.id]) : []), [chain, ui.via]);
  const pivot = base[at];
  const options = useMemo(() => (chain && pivot ? childrenOf(chain, pivot.id) : []), [chain, pivot]);
  const cutChild = options.find((o) => chain?.cut.includes(o.id)) ?? options[0];
  const ordered = cutChild ? [cutChild, ...options.filter((o) => o.id !== cutChild.id)] : options;
  const current = base[at + 1]?.id ?? cutChild?.id;
  const [pick, setPick] = useState(current);

  if (!chain || !pivot) return null;
  const starter = PEOPLE[chain.starter];
  const pickedPath = pathOf(chain, pick === cutChild?.id ? undefined : pick);
  const total = pickedPath.reduce((a, l) => a + l.duration, 0);
  const isCut = pick === cutChild?.id;
  const pickedName = PEOPLE[ordered.find((o) => o.id === pick)?.author ?? '']?.name;

  const play = () => {
    uiStore.setVia(chain.id, isCut ? undefined : pick);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <View style={{ height: 300 + insets.top, overflow: 'hidden' }}>
        <Thumb link={pivot} still={0.9} style={{ position: 'absolute', inset: 0 }} />
        <LinearGradient colors={['rgba(21,20,25,0)', color.ink]} locations={[0, 0.96]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 }} />
        <View style={{ position: 'absolute', top: insets.top + 6, left: 12, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton onPress={() => router.back()} />
          <GlassChip style={{ height: 30, borderRadius: 15 }}>
            <Mono c={color.paper}>{`PAUSED · ${timecode(base.slice(0, at + 1).reduce((a, l) => a + l.duration, 0))}`}</Mono>
          </GlassChip>
        </View>
      </View>
      <ScrollView style={{ marginTop: -34 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130 + insets.bottom, gap: 10 }}>
        <Txt style={{ fontFamily: font.black, fontSize: 32, lineHeight: 34, letterSpacing: -1.1 }}>
          {`${ordered.length === 2 ? 'Two' : ordered.length} ways it went after ${PEOPLE[pivot.author].name}`}
        </Txt>
        <Txt v="body">{`${starter.name} started this chain, so ${starter.name} picks The Cut. Every other take stays one tap away.`}</Txt>
        <View style={{ gap: 10, marginTop: 16 }}>
          {ordered.map((o, k) => (
            <TakeCard key={o.id} chainId={chain.id} link={o} cut={o.id === cutChild?.id} on={pick === o.id} onPress={() => setPick(o.id)} index={k} starter={starter.name} />
          ))}
        </View>
        {/* Mini two-track timeline */}
        <View style={{ marginTop: 18, height: 26, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {base.slice(0, at + 1).map((l) => (
            <Thumb key={l.id} link={l} style={{ width: 22, height: 26, borderRadius: 6 }} />
          ))}
          <View style={{ flex: 1, height: 26 }}>
            {ordered.slice(0, 2).map((o, k) => {
              const len = pathOf(chain, o.id === cutChild?.id ? undefined : o.id).length - at - 1;
              const w = Math.min(100, (len / Math.max(1, chain.length - at - 1)) * 100);
              return (
                <Animated.View
                  key={o.id}
                  style={{ position: 'absolute', left: 0, top: k * 14, height: 12, width: `${w}%`, borderRadius: 3, backgroundColor: pick === o.id ? color.paper : color.w(0.12) }}
                />
              );
            })}
          </View>
        </View>
        <Mono size={9}>{`${isCut ? 'V1' : 'V2'} · ${pickedPath.length} LINKS · ${timecode(total)}${pickedPath.length < chain.length ? ' · OPEN' : ''}`}</Mono>
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
        <Button tone="paper" height={52} icon={<IconPlay c={color.ink} />} label={isCut ? 'Play The Cut' : `Play ${pickedName}’s take`} onPress={play} />
      </View>
    </View>
  );
}

function TakeCard({ chainId, link, cut, on, onPress, starter }: { chainId: string; link: Link; cut: boolean; on: boolean; onPress: () => void; index: number; starter: string }) {
  const color = useColors();
  const chain = useChain(chainId)!;
  const p = PEOPLE[link.author];
  const after = pathOf(chain, cut ? undefined : link.id);
  const idx = after.findIndex((l) => l.id === link.id);
  const linksAfter = after.length - idx - 1;
  const open = after.length < chain.length;
  return (
    <Press
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      scaleTo={0.98}
      style={{ padding: 10, borderRadius: 26, backgroundColor: on ? color.w(0.1) : color.w(0.05), borderWidth: on ? 2 : 1, borderColor: on ? color.paper : color.w(0.08), flexDirection: 'row', gap: 14 }}>
      <Thumb link={link} still={0.45} style={{ width: 92, height: 120, borderRadius: 18 }} />
      <View style={{ flex: 1, gap: 6, paddingTop: 2 }}>
        <Mono c={cut ? color.blush : color.ash} size={9}>{cut ? 'V1 · THE CUT' : 'V2 · OTHER TAKE'}</Mono>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 26, lineHeight: 28, letterSpacing: -0.8 }}>{p.name}</Txt><Verified id={p.id} size={20} /></View>
        <Mono c={color.ash}>{`${p.city} · ${link.duration.toFixed(1)}S`}</Mono>
        <Txt style={{ marginTop: 'auto', fontFamily: font.regular, fontSize: 12, color: color.ash }}>
          {cut ? `Picked by ${starter} · ${linksAfter ? `${linksAfter} links after` : 'next link open'}` : `${linksAfter} link${linksAfter === 1 ? '' : 's'} after${open ? ' · still open' : ''}`}
        </Txt>
      </View>
      <Radio on={on} />
    </Press>
  );
}

/** Always dark: this screen sits on footage. */
export default function Takes() {
  return (
    <Dark>
      <TakesScreen />
    </Dark>
  );
}
