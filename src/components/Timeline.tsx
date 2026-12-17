import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, type ScrollViewInstance, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { PEOPLE } from '@/data/mock';
import { pad2 } from '@/data/store';
import type { Chain, Link } from '@/data/types';
import { color, font, PX_PER_SECOND } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Seam } from './Brand';
import { Press } from './Press';
import { Mono, Txt } from './Txt';

const SEAM_W = 10;
const LEFT = 28;

export type Fork = { afterIndex: number; take: Link; length: number };

export const clipWidth = (l: Link) => Math.max(40, Math.round(l.duration * PX_PER_SECOND));

/**
 * The chain as an edit timeline. V1 is the path being played (The Cut by
 * default), seams are chain links, other takes sit on V2 under the point
 * where they branch, and the open slot is the next link to catch.
 */
export function Timeline({
  chain,
  path,
  forks,
  clock,
  starts,
  index,
  onSeek,
  onCatch,
  onFork,
  showOpen = true,
}: {
  chain: Chain;
  path: Link[];
  forks: Fork[];
  clock: SharedValue<number>;
  starts: number[];
  index: number;
  onSeek: (i: number) => void;
  onCatch?: () => void;
  onFork?: (f: Fork) => void;
  showOpen?: boolean;
}) {
  const color = useColors();
  const widths = useMemo(() => path.map(clipWidth), [path]);
  const offsets = useMemo(() => {
    let x = 0;
    return widths.map((w) => {
      const o = x;
      x += w + SEAM_W;
      return o;
    });
  }, [widths]);
  const durs = useMemo(() => path.map((l) => l.duration), [path]);
  const remaining = Math.max(0, chain.length - path.length);
  const contentW =
    (offsets.length ? offsets[offsets.length - 1] + widths[widths.length - 1] : 0) + (remaining ? SEAM_W + 60 + (remaining - 1) * 62 : 0) + 24;

  const head = useAnimatedStyle(() => {
    const t = clock.value;
    let x = 0;
    for (let k = 0; k < starts.length; k++) {
      if (t >= starts[k] && (k === starts.length - 1 || t < starts[k + 1])) {
        const f = Math.min(1, Math.max(0, (t - starts[k]) / durs[k]));
        x = offsets[k] + f * widths[k];
        break;
      }
    }
    return { transform: [{ translateX: x }] };
  });

  const scroller = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ x: Math.max(0, (offsets[index] ?? 0) - 90), animated: true });
  }, [index, offsets]);

  const ticks = Math.ceil(contentW / 68) + 1;
  const hasForks = forks.length > 0;

  return (
    <View style={{ height: hasForks ? 110 : 76 }}>
      <View style={{ position: 'absolute', left: 0, top: 30, width: 24, alignItems: 'center' }}>
        <Mono c={color.dim} size={8} style={{ letterSpacing: 0 }}>V1</Mono>
      </View>
      {hasForks ? (
        <View style={{ position: 'absolute', left: 0, top: 78, width: 24, alignItems: 'center' }}>
          <Mono c={color.dim} size={8} style={{ letterSpacing: 0 }}>V2</Mono>
        </View>
      ) : null}
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ position: 'absolute', left: LEFT, right: 0, top: 0, bottom: 0 }}
        contentContainerStyle={{ width: contentW, height: '100%' }}>
        {/* Ruler */}
        <View style={{ flexDirection: 'row', height: 14 }} pointerEvents="none">
          {Array.from({ length: ticks }).map((_, k) => (
            <View key={k} style={{ width: 68, borderLeftWidth: 1, borderLeftColor: color.rule, paddingLeft: 3 }}>
              <Txt style={{ fontFamily: font.mono, fontSize: 8, color: color.dim }}>{`00:${pad2(k * 4)}`}</Txt>
            </View>
          ))}
        </View>
        {/* V1 */}
        <View style={{ position: 'absolute', top: 20, left: 0, height: 44, flexDirection: 'row' }}>
          {path.map((l, k) => (
            <View key={l.id} style={{ flexDirection: 'row' }}>
              {k > 0 ? <Seam /> : null}
              <Clip
                num={pad2(k + 1)}
                name={PEOPLE[l.author]?.name ?? '?'}
                width={widths[k]}
                bg={l.author === 'you' ? color.red : l.tone}
                fg={l.author === 'you' ? color.ink : color.paper}
                playing={k === index}
                onPress={() => onSeek(k)}
                label={`Link ${k + 1}, ${PEOPLE[l.author]?.name}, ${PEOPLE[l.author]?.city}${k === index ? ', playing' : ''}`}
              />
            </View>
          ))}
          {remaining > 0 && showOpen ? (
            <>
              <Seam />
              <Press
                accessibilityRole="button"
                accessibilityLabel={`Link ${path.length + 1} is open, catch it`}
                onPress={onCatch}
                hapticOn="thud"
                style={{
                  width: 60,
                  height: 44,
                  borderRadius: 6,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: color.red,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Mono c={color.blush} size={10}>{`+ ${pad2(path.length + 1)}`}</Mono>
              </Press>
              {Array.from({ length: remaining - 1 }).map((_, k) => (
                <Hatch key={k} />
              ))}
            </>
          ) : null}
        </View>
        {/* V2: other takes, under the point where they branch */}
        {forks.map((f) => {
          const x = (offsets[f.afterIndex] ?? 0) + (widths[f.afterIndex] ?? 0) + SEAM_W;
          return (
            <Press
              key={f.take.id}
              accessibilityRole="button"
              accessibilityLabel={`Another take branches off after ${PEOPLE[path[f.afterIndex]?.author]?.name}`}
              onPress={() => onFork?.(f)}
              style={{ position: 'absolute', left: x, top: 72, height: 32, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ position: 'absolute', left: -4, top: -8, width: 1, height: 24, backgroundColor: color.smoke, opacity: 0.7 }} />
              <View style={{ width: clipWidth(f.take), height: 32, borderRadius: 6, backgroundColor: f.take.tone, paddingHorizontal: 6, justifyContent: 'center' }}>
                <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 10 }}>{PEOPLE[f.take.author]?.name}</Txt>
              </View>
              <Txt style={{ paddingLeft: 10, fontFamily: font.semibold, fontSize: 12, color: color.ash }}>
                {f.length > 1 ? `Other take · ${f.length} links ›` : 'Other take ›'}
              </Txt>
            </Press>
          );
        })}
        {/* Playhead */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -1, top: 12, width: 2, height: hasForks ? 96 : 58, backgroundColor: color.paper, borderRadius: 1 }, head]}>
          <View style={{ position: 'absolute', left: -5, top: -3, width: 12, height: 8, borderTopLeftRadius: 2, borderTopRightRadius: 2, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: color.paper }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function Clip({
  num,
  name,
  width,
  bg,
  fg,
  playing,
  onPress,
  label,
}: {
  num: string;
  name: string;
  width: number;
  bg: string;
  fg: string;
  playing: boolean;
  onPress: () => void;
  label: string;
}) {
  const color = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width,
        height: 44,
        borderRadius: 6,
        backgroundColor: bg,
        paddingHorizontal: 6,
        paddingVertical: 5,
        justifyContent: 'space-between',
        borderWidth: playing ? 2 : 0,
        borderColor: color.paper,
      }}>
      <Txt style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 0.5, color: fg, opacity: 0.8 }}>{num}</Txt>
      <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 10, color: fg }}>{name}</Txt>
    </Press>
  );
}

function Hatch() {
  const color = useColors();
  return (
    <View style={{ marginLeft: 6, width: 56, height: 44, borderRadius: 6, overflow: 'hidden', backgroundColor: color.hatchB }}>
      {Array.from({ length: 14 }).map((_, k) => (
        <View
          key={k}
          style={{ position: 'absolute', left: k * 8 - 40, top: -10, width: 4, height: 80, backgroundColor: color.hatchA, transform: [{ rotate: '45deg' }] }}
        />
      ))}
    </View>
  );
}
