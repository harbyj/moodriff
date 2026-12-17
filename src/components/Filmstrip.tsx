import { useEffect, useRef } from 'react';
import { Breathe } from './Motion';
import { ScrollView, type ScrollViewInstance, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { pad2 } from '@/data/store';
import type { Chain, Link } from '@/data/types';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { LinkMark, Seam } from './Brand';
import { Glass } from './Glass';
import { Press } from './Press';
import type { Fork } from './Timeline';
import { Thumb } from './Thumb';
import { Mono, Txt } from './Txt';

const TW = 44;
const TH = 58;

/**
 * The chain as a floating filmstrip: one poster frame per link, joined by
 * small chain links, the open slot, and Catch at the end. Tap a frame to jump.
 */
export function Filmstrip({
  chain,
  path,
  forks,
  index,
  local,
  finished,
  onSeek,
  onCatch,
  onFork,
  onCredits,
}: {
  chain: Chain;
  path: Link[];
  forks: Fork[];
  index: number;
  local: SharedValue<number>;
  finished: boolean;
  onSeek: (i: number) => void;
  onCatch: () => void;
  onFork: (f: Fork) => void;
  onCredits: () => void;
}) {
  const color = useColors();
  const scroller = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ x: Math.max(0, index * (TW + 9) - 60), animated: true });
  }, [index]);
  const progress = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, local.value)) * 100}%` }));
  return (
    <Glass radius={30} intensity={42} style={{ height: 88, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 8, gap: 8 }}>
      <ScrollView ref={scroller} horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', paddingTop: 10, paddingRight: 6 }}>
        {path.map((l, i) => {
          const cur = i === index;
          const fork = forks.filter((f) => f.afterIndex === i - 1);
          return (
            <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              {i > 0 ? <Seam h={16} stroke={color.t(0.5)} /> : null}
              <Press accessibilityRole="button" accessibilityLabel={`Link ${i + 1}${cur ? ', playing' : ''}`} onPress={() => onSeek(i)} scaleTo={0.94} hapticOn="tap">
                <View style={{ width: TW, height: TH, borderRadius: 13, borderWidth: cur ? 2 : 0, borderColor: color.paper, opacity: cur ? 1 : 0.86, overflow: 'hidden' }}>
                  <Thumb link={l} style={{ position: 'absolute', inset: 0 }} />
                  {l.author === 'you' ? <View style={{ position: 'absolute', right: 4, top: 4, width: 8, height: 8, borderRadius: 4, backgroundColor: color.red }} /> : null}
                  <Mono size={8} c={color.onRed} style={{ position: 'absolute', left: 4, top: 3, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 3 }}>{pad2(i + 1)}</Mono>
                  {cur ? (
                    <View style={{ position: 'absolute', left: 4, right: 4, bottom: 4, height: 3, borderRadius: 2, backgroundColor: color.w(0.3), overflow: 'hidden' }}>
                      <Animated.View style={[{ height: 3, borderRadius: 2, backgroundColor: color.paper }, progress]} />
                    </View>
                  ) : null}
                </View>
              </Press>
              {fork.length ? (
                <Press accessibilityRole="button" accessibilityLabel={`${fork.length + 1} takes of link ${i + 1}`} onPress={() => onFork(fork[0])} hapticOn="tap" style={{ position: 'absolute', right: -8, top: -11, height: 18, paddingHorizontal: 6, borderRadius: 9, backgroundColor: color.paper, justifyContent: 'center' }}>
                  <Mono size={8} c={color.ink} style={{ letterSpacing: 0.4 }}>{`${fork.length + 1} TAKES`}</Mono>
                </Press>
              ) : null}
            </View>
          );
        })}
        {!finished ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Seam h={16} stroke={color.t(0.5)} />
            <View style={{ width: 34, height: TH, borderRadius: 13, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.t(0.35), alignItems: 'center', justifyContent: 'center' }}>
              <Mono size={8} c={color.ash}>{pad2(path.length + 1)}</Mono>
            </View>
          </View>
        ) : null}
      </ScrollView>
      {finished ? (
        <Press accessibilityRole="button" onPress={onCredits} hapticOn="tap" style={{ height: 60, paddingHorizontal: 16, borderRadius: 22, backgroundColor: color.paper, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: font.black, fontSize: 15, color: color.ink }}>Credits</Txt>
          <Mono size={8} c={color.ink}>{`${path.length} LINKS`}</Mono>
        </Press>
      ) : (
        <Breathe amount={0.03} period={2200}>
        <Press accessibilityRole="button" accessibilityLabel={`Catch link ${path.length + 1}`} onPress={onCatch} hapticOn="thud" style={{ height: 60, paddingLeft: 12, paddingRight: 16, borderRadius: 22, backgroundColor: color.red, flexDirection: 'row', alignItems: 'center', gap: 8, shadowColor: color.red, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
          <LinkMark width={26} first={color.onRed} second={color.night} tail={false} />
          <View>
            <Txt style={{ fontFamily: font.black, fontSize: 16, color: color.onRed, lineHeight: 18 }}>Catch</Txt>
            <Mono size={8} c={color.onRed} style={{ opacity: 0.85 }}>{`LINK ${pad2(path.length + 1)}`}</Mono>
          </View>
        </Press>
        </Breathe>
      )}
    </Glass>
  );
}
