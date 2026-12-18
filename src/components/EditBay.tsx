import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PEOPLE } from '@/data/mock';
import { forksOf, pad2, pathOf, timecode } from '@/data/store';
import type { Chain, Link } from '@/data/types';
import { uiStore, useUI } from '@/lib/ui';
import { useChainClock } from '@/lib/useChainClock';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Seam } from './Brand';
import { ClipStage } from './ClipStage';
import { IconPause, IconPlay } from './Icons';
import { haptic, Press } from './Press';
import { Mono, Txt } from './Txt';
import { Verified } from '@/components/Verified';

const PX = 24; // px per second
const ROW = 46;
const LABEL_W = 92;

type Track = { key: string; label: string; via?: string; links: Link[]; start: number; owner: string; open: boolean };

/**
 * Landscape: the chain as an editing desk. The Cut on V1, every other take
 * on its own track from the point where it split. Tap a take to watch it.
 */
export function EditBay({ chain }: { chain: Chain }) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const ui = useUI();
  const via = ui.via[chain.id];
  const path = useMemo(() => pathOf(chain, via), [chain, via]);
  const player = useChainClock(path, { active: true, onEnd: () => player.restart() });
  const cut = useMemo(() => pathOf(chain), [chain]);

  const tracks: Track[] = useMemo(() => {
    const t: Track[] = [{ key: 'v1', label: 'THE CUT', links: cut, start: 0, owner: PEOPLE[chain.starter].name, open: cut.length < chain.length }];
    forksOf(chain, cut).forEach((f, k) => {
      const full = pathOf(chain, f.take.id);
      const start = cut.slice(0, f.afterIndex + 1).reduce((a, l) => a + l.duration, 0);
      t.push({ key: f.take.id, label: `TAKE ${k + 2}`, via: f.take.id, links: full.slice(f.afterIndex + 1), start, owner: PEOPLE[f.take.author].name, open: full.length < chain.length });
    });
    return t;
  }, [chain, cut]);

  const watching = (tr: Track) => (tr.via ? via === tr.via || (!!via && tr.links.some((l) => l.id === via)) : !via);
  const total = Math.max(...tracks.map((tr) => tr.start + tr.links.reduce((a, l) => a + l.duration, 0))) + 6;
  const width = total * PX + 80;
  const cur = player.current;
  const person = cur ? PEOPLE[cur.author] : undefined;

  const head = useAnimatedStyle(() => ({ transform: [{ translateX: player.clock.value * PX }] }));

  const pick = (tr: Track, l: Link) => {
    haptic.tap();
    uiStore.setVia(chain.id, tr.via);
    const p = pathOf(chain, tr.via);
    const i = p.findIndex((x) => x.id === l.id);
    setTimeout(() => player.seek(Math.max(0, i)), 0);
  };

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#0E0D11', paddingLeft: Math.max(insets.left, 12), paddingRight: Math.max(insets.right, 12), paddingVertical: 12, gap: 14 }}>
      {/* Monitor */}
      <View style={{ aspectRatio: 9 / 16, height: '100%', borderRadius: 12, overflow: 'hidden', backgroundColor: '#2B2630' }}>
        {cur ? <ClipStage link={cur} index={player.index} progress={player.local} playing={player.playing} /> : null}
        <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.heavy, fontSize: 22, letterSpacing: -0.6 }}>{person?.name}</Txt><Verified id={person?.id} size={18} /></View>
          <Mono c={color.ash} size={8}>{`LINK ${pad2(player.index + 1)} · ${person?.city ?? ''}`}</Mono>
        </View>
      </View>

      {/* Desk */}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <View style={{ gap: 2 }}>
            <Mono c={color.blush}>{`EDIT BAY · ${chain.title}`}</Mono>
            <Txt style={{ fontFamily: font.heavy, fontSize: 20, letterSpacing: -0.5 }}>{tracks.length > 1 ? `${tracks.length} versions of this chain` : 'One version so far'}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Mono c={color.paper} size={11}>{`${pad2(path.length)} LINKS · ${timecode(player.total)}`}</Mono>
            <Press accessibilityLabel={player.playing ? 'Pause' : 'Play'} onPress={() => player.setPlaying(!player.playing)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
              {player.playing ? <IconPause c={color.ink} /> : <IconPlay c={color.ink} />}
            </Press>
          </View>
        </View>

        <View style={{ flex: 1, flexDirection: 'row' }}>
          {/* Track labels */}
          <View style={{ width: LABEL_W, paddingTop: 22, gap: 6 }}>
            {tracks.map((tr, k) => (
              <View key={tr.key} style={{ height: ROW, justifyContent: 'center', gap: 2 }}>
                <Mono c={k === 0 ? color.red : color.ash} size={9}>{`V${k + 1} · ${tr.label}`}</Mono>
                <Mono size={8}>{watching(tr) ? 'WATCHING' : k === 0 ? `PICKED BY ${tr.owner}` : `FROM ${tr.owner}`}</Mono>
              </View>
            ))}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ width }}>
            <View style={{ width }}>
            <View style={{ height: 16, flexDirection: 'row' }}>
              {Array.from({ length: Math.ceil(total / 2) + 1 }).map((_, k) => (
                <View key={k} style={{ width: PX * 2, borderLeftWidth: 1, borderLeftColor: color.rule, paddingLeft: 3 }}>
                  <Txt style={{ fontFamily: font.mono, fontSize: 8, color: color.dim }}>{k % 2 === 0 ? timecode(k * 2) : ''}</Txt>
                </View>
              ))}
            </View>
            <View style={{ marginTop: 6, gap: 6 }}>
              {tracks.map((tr, k) => {
                const on = watching(tr);
                let t = tr.start;
                return (
                  <View key={tr.key} style={{ height: ROW, borderRadius: 8, backgroundColor: on ? color.t(0.06) : 'transparent' }}>
                    {k > 0 ? <View style={{ position: 'absolute', left: tr.start * PX - 6, top: -ROW / 2, width: 1, height: ROW / 2 + 8, backgroundColor: color.smoke, opacity: 0.6 }} /> : null}
                    {tr.links.map((l, i) => {
                      const x = t * PX;
                      t += l.duration;
                      const p = PEOPLE[l.author];
                      const playing = cur?.id === l.id;
                      return (
                        <View key={l.id} style={{ position: 'absolute', left: x, top: 3, flexDirection: 'row', alignItems: 'center' }}>
                          {i > 0 ? <View style={{ position: 'absolute', left: -9 }}><Seam h={16} /></View> : null}
                          <Press
                            accessibilityRole="button"
                            accessibilityLabel={`${p.name}, ${tr.label.toLowerCase()}`}
                            onPress={() => pick(tr, l)}
                            hapticOn={null}
                            style={{ width: l.duration * PX - 4, height: ROW - 6, borderRadius: 6, backgroundColor: l.author === 'you' ? color.red : l.tone, paddingHorizontal: 6, justifyContent: 'center', borderWidth: playing ? 2 : 0, borderColor: color.onRed }}>
                            <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 11, color: l.author === 'you' ? color.ink : color.onRed }}>{p.name}</Txt>
                            <Mono size={7} c={l.author === 'you' ? color.ink : color.ash}>{p.city}</Mono>
                          </Press>
                        </View>
                      );
                    })}
                    {tr.open ? (
                      <Press
                        accessibilityRole="button"
                        accessibilityLabel={`Catch the next link on ${tr.label.toLowerCase()}`}
                        hapticOn="thud"
                        onPress={() => router.push({ pathname: '/camera', params: { chainId: chain.id, parentId: tr.links[tr.links.length - 1]?.id ?? 'none' } })}
                        style={{ position: 'absolute', left: t * PX + 6, top: 3, width: 54, height: ROW - 6, borderRadius: 6, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
                        <Mono c={color.blush}>+ CATCH</Mono>
                      </Press>
                    ) : null}
                  </View>
                );
              })}
            </View>
            {/* Playhead: runs along whichever version is playing */}
            <Animated.View style={[{ position: 'absolute', left: 0, top: 10, width: 2, height: tracks.length * (ROW + 6) + 16, backgroundColor: color.paper, borderRadius: 1, pointerEvents: 'none' }, head]} />
            </View>
          </ScrollView>
        </View>
        <Mono size={8} style={{ marginTop: 6 }}>TAP A CLIP TO WATCH THAT VERSION · TURN UPRIGHT TO GO BACK</Mono>
      </View>
    </View>
  );
}
