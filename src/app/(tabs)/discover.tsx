import { darkColors } from '@/theme/tokens';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { LinkMark, Seam } from '@/components/Brand';
import { Glass, GlassChip } from '@/components/Glass';
import { IconBolt, IconClock, IconHourglass, IconSearch, IconSplit, IconUsers, IconBook } from '@/components/Icons';
import { Still } from '@/components/Still';
import { useNavHeight } from '@/components/NavBar';
import { PhotoTile } from '@/components/PhotoTile';
import { Press } from '@/components/Press';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { isFinished, pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain, Mood } from '@/data/types';
import { localTime } from '@/lib/cities';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

const WAYS = [
  { href: '/elsewhere', title: 'Elsewhere', line: 'Same prompt as a stranger far away. Blind reveal.', still: 'dw-kenji', icon: <IconSplit size={18} c={color.paper} /> },
  { href: '/moment', title: 'Same Moment', line: 'Everyone films the same second, worldwide.', still: 'red-cup-later-amara', icon: <IconClock size={18} c={color.paper} /> },
  { href: '/circles', title: 'Riff Circles', line: 'Small groups that end on purpose.', still: 'wn-priya', icon: <IconUsers size={18} c={color.paper} /> },
  { href: '/now', title: 'Riff Now', line: 'Free for a bit? Match with someone free too.', still: 'rc-jonas', icon: <IconBolt size={18} c={color.paper} /> },
  { href: '/capsules', title: 'Time capsules', line: 'Seal clips. Open them in a year.', still: 'rc-noor', icon: <IconHourglass size={18} c={color.paper} /> },
  { href: '/experiment', title: 'Experiments', line: 'One story, one word each.', still: 'wn-sofia', icon: <IconBook size={18} c={color.paper} /> },
];

const MOODS: (Mood | 'All')[] = ['All', 'Playful', 'Tender', 'Chaotic', 'Late night'];

/** Discover: today's prompt, chains with an open slot, moods, people around the world. */
export default function Discover() {
  const color = useColors();
  const snap = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const navH = useNavHeight();
  const [mood, setMood] = useState<Mood | 'All'>('All');
  const open = snap.chains.filter((c) => !isFinished(c, pathOf(c)) && (mood === 'All' || c.mood === mood));
  const watch = (c: Chain) => {
    uiStore.setVia(c.id, undefined);
    uiStore.focusChain(c.id);
    router.navigate('/');
  };
  const people = ['yuna', 'kenji', 'sofia', 'ada', 'priya', 'lucas', 'elif', 'amara'];

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: navH + 28 }}>
        <View style={{ paddingHorizontal: 16 }}>
          <Txt style={{ marginLeft: 4, fontFamily: font.black, fontSize: 34, letterSpacing: -1.1 }}>Discover</Txt>
          <Press accessibilityRole="search" accessibilityLabel="Search" hapticOn={null} scaleTo={0.99} onPress={() => router.push('/search')}>
            <Glass tone="solid" radius={22} style={{ marginTop: 14, height: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }}>
              <IconSearch size={18} c={color.smoke} />
              <Txt style={{ fontFamily: font.semibold, fontSize: 15, color: color.smoke }}>Chains, people, cities</Txt>
            </Glass>
          </Press>

          <Appear y={14}>
            <Dark>
<Press accessibilityRole="button" scaleTo={0.985} onPress={() => router.push('/daily')} style={{ marginTop: 18, height: 220, borderRadius: 28, overflow: 'hidden', backgroundColor: darkColors.panel }}>
              <View style={{ position: 'absolute', inset: 0, flexDirection: 'row', flexWrap: 'wrap' }}>
                {snap.collection.photos.slice(0, 6).map((ph, i) => (
                  <View key={ph.id} style={{ width: '33.34%', height: '50%' }}>
                    <PhotoTile photo={ph} variant={i} />
                  </View>
                ))}
              </View>
              <LinearGradient colors={['rgba(21,20,25,0.1)', 'rgba(21,20,25,0.92)']} style={{ position: 'absolute', inset: 0 }} />
              <GlassChip style={{ position: 'absolute', left: 14, top: 14 }}>
                <Mono size={8} c={darkColors.paper}>TODAY · EVERYONE, ONE PROMPT</Mono>
              </GlassChip>
              <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Txt style={{ fontFamily: font.black, fontSize: 24, lineHeight: 26, letterSpacing: -0.6 }}>{snap.collection.prompt}</Txt>
                  <Mono size={8} c={darkColors.ash}>{`${snap.collection.total.toLocaleString('en-US')} PHOTOS · ${snap.collection.cities} CITIES`}</Mono>
                </View>
                <View style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: darkColors.red, justifyContent: 'center' }}>
                  <Txt style={{ fontFamily: font.heavy, fontSize: 14, color: darkColors.onRed }}>Add yours</Txt>
                </View>
              </View>
            </Press>
</Dark>
          </Appear>
        </View>

        <View style={{ marginTop: 26, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Txt style={{ fontFamily: font.black, fontSize: 20, letterSpacing: -0.4 }}>Open now</Txt>
          <Mono size={8}>CATCH THE NEXT LINK</Mono>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingTop: 12 }}>
          {MOODS.map((m) => (
            <Press key={m} accessibilityRole="button" accessibilityState={{ selected: mood === m }} onPress={() => setMood(m)} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: mood === m ? color.paper : color.w(0.08), justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: mood === m ? color.ink : color.ash }}>{m}</Txt>
            </Press>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={232} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingTop: 12 }}>
          {open.map((c, k) => {
            const path = pathOf(c);
            const last = path[path.length - 1];
            return (
              <Appear key={c.id} y={14} delay={k * 60}>
                <Dark>
<Press accessibilityRole="button" accessibilityLabel={`${c.title}, link ${path.length + 1} is open`} scaleTo={0.98} onPress={() => watch(c)} style={{ width: 220, height: 300, borderRadius: 26, overflow: 'hidden', backgroundColor: darkColors.panel }}>
                  {last ? <Thumb link={last} style={{ position: 'absolute', inset: 0 }} /> : null}
                  <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.92)']} locations={[0.35, 1]} style={{ position: 'absolute', inset: 0 }} />
                  <GlassChip style={{ position: 'absolute', left: 12, top: 12 }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 11 }}>{c.mood}</Txt>
                  </GlassChip>
                  <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, gap: 8 }}>
                    <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 20, lineHeight: 22, letterSpacing: -0.4 }}>{c.title}</Txt>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {path.slice(-4).map((l, i) => (
                        <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                          {i > 0 ? <Seam h={12} stroke={darkColors.t(0.5)} /> : null}
                          <Thumb link={l} style={{ width: 20, height: 26, borderRadius: 6 }} />
                        </View>
                      ))}
                      <Seam h={12} stroke={darkColors.t(0.5)} />
                      <View style={{ height: 26, paddingHorizontal: 8, borderRadius: 8, backgroundColor: darkColors.red, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <LinkMark width={16} first={darkColors.onRed} second={darkColors.night} tail={false} />
                        <Mono size={8} c={darkColors.onRed}>{pad2(path.length + 1)}</Mono>
                      </View>
                    </View>
                    <Mono size={8} c={darkColors.ash}>{`${path.length} OF ${c.length} · ${new Set(path.map((l) => PEOPLE[l.author]?.city)).size} CITIES`}</Mono>
                  </View>
                </Press>
</Dark>
              </Appear>
            );
          })}
        </ScrollView>

        <View style={{ marginTop: 26, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Txt style={{ fontFamily: font.black, fontSize: 20, letterSpacing: -0.4 }}>More ways to riff</Txt>
          <Mono size={8}>NEW</Mono>
        </View>
        <View style={{ marginTop: 12, paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {WAYS.map((w, k) => (
            <Appear key={w.href} y={12} delay={k * 40} style={{ width: '48.8%' }}>
              <Dark>
<Press accessibilityRole="button" accessibilityLabel={w.title} scaleTo={0.97} onPress={() => router.push(w.href as never)} style={{ height: 168, borderRadius: 24, overflow: 'hidden', backgroundColor: darkColors.panel }}>
                <Still id={w.still} style={{ position: 'absolute', inset: 0 }} />
                <LinearGradient colors={['rgba(21,20,25,0.2)', 'rgba(21,20,25,0.92)']} style={{ position: 'absolute', inset: 0 }} />
                <View style={{ position: 'absolute', left: 12, top: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: darkColors.t(0.14), alignItems: 'center', justifyContent: 'center' }}>{w.icon}</View>
                <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, gap: 3 }}>
                  <Txt style={{ fontFamily: font.black, fontSize: 17, letterSpacing: -0.3 }}>{w.title}</Txt>
                  <Txt style={{ fontFamily: font.semibold, fontSize: 11.5, lineHeight: 15, color: darkColors.ash }}>{w.line}</Txt>
                </View>
              </Press>
</Dark>
            </Appear>
          ))}
        </View>

        <View style={{ marginTop: 26, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Txt style={{ fontFamily: font.black, fontSize: 20, letterSpacing: -0.4 }}>Around the world</Txt>
          <Mono size={8}>LOCAL TIME</Mono>
        </View>
        <View style={{ marginTop: 12, paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {people.map((id) => {
            const p = PEOPLE[id];
            const following = !!snap.follows[id];
            return (
              <Glass key={id} tone="solid" radius={22} style={{ width: '48.8%', padding: 12, gap: 10 }}>
                <Press accessibilityRole="link" onPress={() => router.push({ pathname: '/profile/[id]', params: { id } })} hapticOn={null} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar id={id} size={40} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt numberOfLines={1} style={{ fontFamily: font.black, fontSize: 15 }}>{p.name}</Txt><Verified id={id} size={14} /></View>
                    <Mono size={8} numberOfLines={1}>{`${p.city} · ${localTime(p.city, Date.now())}`}</Mono>
                  </View>
                </Press>
                <Press accessibilityRole="button" onPress={() => repo.toggleFollowPerson(id)} style={{ height: 32, borderRadius: 16, backgroundColor: following ? color.w(0.08) : color.paper, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: following ? color.ash : color.ink }}>{following ? 'Following' : 'Follow'}</Txt>
                </Press>
              </Glass>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
