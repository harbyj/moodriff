import { Redirect, router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, PanResponder, Platform, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Filmstrip } from '@/components/Filmstrip';
import { Glass, GlassChip, Segmented } from '@/components/Glass';
import { LinkMark, Wordmark } from '@/components/Brand';
import { IconBookmark, IconComment, IconDownload, IconMore, IconPause, IconShare } from '@/components/Icons';
import { MoreSheet } from '@/components/MoreSheet';
import { RiffBurst } from '@/components/RiffBurst';
import { SaveSheet } from '@/components/SaveSheet';
import { ClipStage } from '@/components/ClipStage';
import { EditBay } from '@/components/EditBay';
import { useNavHeight } from '@/components/NavBar';
import { haptic, Press } from '@/components/Press';
import type { Fork } from '@/components/Timeline';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { forksOf, isFinished, pad2, pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain } from '@/data/types';
import { localTime } from '@/lib/cities';
import { captureToPhotos } from '@/lib/save';
import { toast, uiStore, useUI } from '@/lib/ui';
import { useChainClock } from '@/lib/useChainClock';
import { color, font } from '@/theme/tokens';


export default function Watch() {
  const snap = useSnapshot();
  const { height, width } = useWindowDimensions();
  const landscape = width > height;
  const navH = useNavHeight();
  const [feed, setFeed] = useState<'for' | 'friends'>('for');
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      // Watch is the one screen that turns sideways (into the edit bay).
      ScreenOrientation.unlockAsync().catch(() => {});
      return () => {
        setFocused(false);
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
      };
    }, []),
  );

  const ui = useUI();
  const chains = useMemo(() => {
    const list = snap.chains.filter((c) => !ui.hidden[c.id]);
    if (feed === 'friends') {
      const friends = new Set(['yuna', 'priya', 'lucas', 'amara', 'you']);
      return list.filter((c) => c.links.some((l) => friends.has(l.author)) || c.starter === 'you');
    }
    return list;
  }, [snap.chains, feed, ui.hidden]);

  const list = useRef<FlatList<Chain>>(null);
  const focusN = useRef(0);
  useEffect(() => {
    const f = ui.focus;
    if (!f || f.n === focusN.current) return;
    focusN.current = f.n;
    const i = chains.findIndex((c) => c.id === f.chainId);
    if (i >= 0) {
      list.current?.scrollToIndex({ index: i, animated: false });
      setActive(i);
    }
  }, [ui.focus, chains]);

  if (!snap.me.onboarded) return <Redirect href="/first-open" />;
  if (landscape && chains[active]) return <EditBay chain={chains[active]} />;

  const pageH = height;
  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <FlatList
        ref={list}
        data={chains}
        keyExtractor={(c) => c.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        getItemLayout={(_, i) => ({ length: pageH, offset: pageH * i, index: i })}
        onMomentumScrollEnd={(e) => setActive(Math.round(e.nativeEvent.contentOffset.y / pageH))}
        renderItem={({ item, index }) => (
          <ChainPage chain={item} height={pageH} active={(focused || !!ui.overlay) && index === active} feed={feed} setFeed={setFeed} />
        )}
      />
    </View>
  );
}

function ChainPage({
  chain,
  height,
  active,
  feed,
  setFeed,
}: {
  chain: Chain;
  height: number;
  active: boolean;
  feed: 'for' | 'friends';
  setFeed: (f: 'for' | 'friends') => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ui = useUI();
  const snap = useSnapshot();
  const path = useMemo(() => pathOf(chain, ui.via[chain.id]), [chain, ui.via]);
  const forks = useMemo(() => forksOf(chain, path), [chain, path]);
  const finished = isFinished(chain, path);
  const player = useChainClock(path, { active, onEnd: () => (finished ? router.push({ pathname: '/wrapped', params: { id: chain.id } }) : player.restart()) });
  const cur = player.current;
  const person = cur ? PEOPLE[cur.author] : undefined;
  const following = !!ui.following[chain.id];
  const onCut = !ui.via[chain.id];
  const unread = snap.activity.some((a) => a.unread);
  const chat = snap.conversations.find((c) => c.kind === 'chain' && c.chainId === chain.id);
  const chatUnread = snap.conversations.some((c) => c.unread > 0);
  const frame = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [capturing, setCapturing] = useState(false);
  const repo = useRepo();
  const [sheet, setSheet] = useState<'save' | 'more' | null>(null);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const riffs = snap.riffs[chain.id] ?? { count: 0, mine: false };
  const comments = snap.comments.filter((c) => c.chainId === chain.id).length;

  // A comment's link chip asks Watch to jump to that link.
  const jump = ui.jump;
  const handled = useRef(0);
  useEffect(() => {
    if (!jump || jump.chainId !== chain.id || handled.current === jump.n) return;
    const i = path.findIndex((l) => l.id === jump.linkId);
    if (i >= 0) {
      handled.current = jump.n;
      player.seek(i);
    } else if (chain.links.some((l) => l.id === jump.linkId)) {
      uiStore.setVia(chain.id, jump.linkId); // an other take: switch path, then seek on the next pass
    }
  }, [jump, chain, path, player]);

  // Swipe sideways between links; vertical stays with the feed.
  const step = useRef((d: 1 | -1) => {});
  const swipedAt = useRef(0);
  step.current = (d) => {
    const next = player.index + d;
    if (next < 0) {
      haptic.thud();
      player.seek(0);
      return;
    }
    if (next >= path.length) {
      haptic.thud();
      toast(finished ? 'That was the last link' : `That is the newest link. Catch link ${pad2(path.length + 1)}`);
      return;
    }
    haptic.tap();
    player.seek(next);
  };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_, g) => {
          swipedAt.current = Date.now();
          if (g.dx < -48 || g.vx < -0.5) step.current(1);
          else if (g.dx > 48 || g.vx > 0.5) step.current(-1);
        },
      }),
    [],
  );

  // Single tap pauses, double tap riffs.
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onTap = (x: number, y: number) => {
    const now = Date.now();
    if (now - swipedAt.current < 400) return; // the end of a swipe is not a tap
    if (now - lastTap.current < 280) {
      if (tapTimer.current) clearTimeout(tapTimer.current);
      tapTimer.current = null;
      lastTap.current = 0;
      riff(x, y);
      return;
    }
    lastTap.current = now;
    tapTimer.current = setTimeout(() => {
      tapTimer.current = null;
      player.setPlaying(!player.playing);
    }, 280);
  };
  const riff = (x: number, y: number) => {
    haptic.success();
    repo.riff(chain.id);
    setBursts((b) => [...b.slice(-4), { id: Date.now() + Math.random(), x, y }]);
  };
  const dropBurst = useCallback((id: number) => setBursts((b) => b.filter((k) => k.id !== id)), []);

  const saveFrame = async () => {
    if (!cur) return;
    player.setPlaying(false);
    setCapturing(true);
    await new Promise((r) => setTimeout(r, 80));
    await captureToPhotos(frame.current, 'Frame saved to Photos');
    setCapturing(false);
  };

  const catchIt = () =>
    router.push({ pathname: '/camera', params: { chainId: chain.id, parentId: path[path.length - 1]?.id ?? 'none' } });
  const openFork = (f: Fork) => router.push({ pathname: '/takes', params: { chainId: chain.id, after: String(f.afterIndex) } });

  const navH = useNavHeight();
  const stripBottom = navH + 10;
  const follows = person && person.id !== 'you' ? !!snap.follows[person.id] : true;

  return (
    <View style={{ height, backgroundColor: color.ink }}>
      <View {...pan.panHandlers} style={{ height, overflow: 'hidden', backgroundColor: '#2B2630' }}>
        <View ref={frame} collapsable={false} style={StyleSheet.absoluteFill}>
          {cur ? <ClipStage link={cur} index={player.index} progress={player.local} playing={active && player.playing} /> : null}
          {capturing && person ? (
            <View style={{ position: 'absolute', left: 16, bottom: 16, gap: 4 }}>
              <Wordmark size={20} />
              <Mono c={color.paper} size={9}>{`${chain.title} · LINK ${pad2(player.index + 1)} · ${person.name} · ${person.city}`}</Mono>
            </View>
          ) : null}
        </View>
        <Press
          accessibilityLabel={player.playing ? 'Pause' : 'Play'}
          accessibilityHint="Double tap to riff. Swipe sideways for the next or previous link"
          hapticOn={null}
          scaleTo={1}
          onPress={(e) => (Platform.OS === 'web' ? onTap(e.nativeEvent.pageX, e.nativeEvent.pageY) : onTap(e.nativeEvent.locationX, e.nativeEvent.locationY))}
          style={StyleSheet.absoluteFill}
        />
        {bursts.map((b) => (
          <RiffBurst key={b.id} x={b.x} y={b.y} onDone={() => dropBurst(b.id)} />
        ))}
        <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0.55)', 'rgba(21,20,25,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 90 + insets.top }} />
        <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.78)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 420 }} />

        {!player.playing ? (
          <Appear duration={120} scale={0.85} pointerEvents="none" style={styles.pause}>
            <Glass radius={34} tone="light" style={{ width: 68, height: 68, alignItems: 'center', justifyContent: 'center' }}>
              <IconPause size={22} c={color.paper} />
            </Glass>
          </Appear>
        ) : null}

        <View style={{ position: 'absolute', top: insets.top + 6, left: 16, right: 16, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Glass radius={22} style={{ height: 44, paddingHorizontal: 16, justifyContent: 'center' }}>
            <Wordmark size={21} />
          </Glass>
          <Segmented
            items={[
              { key: 'for', label: 'For you' },
              { key: 'friends', label: 'Friends' },
            ]}
            value={feed}
            onChange={setFeed}
          />
        </View>

        <Glass radius={32} style={{ position: 'absolute', right: 14, bottom: stripBottom + 88 + 24, width: 62, paddingVertical: 14, alignItems: 'center', gap: 14 }}>
          <Press accessibilityRole="button" accessibilityState={{ selected: riffs.mine }} accessibilityLabel={`Riff, ${riffs.count}`} hapticOn={null} onPress={() => riff(width / 2, height * 0.4)} style={styles.rail}>
            <View style={{ height: 24, justifyContent: 'center' }}>
              <LinkMark width={30} first={color.paper} second={riffs.mine ? color.red : 'rgba(247,247,248,0.55)'} tail={false} />
            </View>
            <Txt style={[styles.railLabel, riffs.mine && { color: color.blush }]}>{compact(riffs.count)}</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel={`Comments, ${comments}`} onPress={() => router.push({ pathname: '/comments', params: { chainId: chain.id, linkId: cur?.id ?? '' } })} style={styles.rail}>
            <IconComment c={color.paper} size={24} />
            <Txt style={styles.railLabel}>{comments ? compact(comments) : 'Say'}</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel="Save or download" onPress={() => setSheet('save')} style={styles.rail}>
            <IconDownload c={color.paper} size={24} />
            <Txt style={styles.railLabel}>Save</Txt>
          </Press>
          <Press
            accessibilityRole="button"
            accessibilityLabel="Share this chain"
            onPress={() => Share.share({ message: `“${chain.title}” on moodriff. Watch it, then catch the next link: https://moodriff.app/c/${chain.id}` })}
            style={styles.rail}>
            <IconShare c={color.paper} size={24} />
            <Txt style={styles.railLabel}>Share</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel="More" onPress={() => setSheet('more')} style={{ height: 22, justifyContent: 'center' }}>
            <IconMore c={color.paper} />
          </Press>
        </Glass>

        <View style={{ position: 'absolute', left: 16, right: 92, bottom: stripBottom + 88 + 18, gap: 10, alignItems: 'flex-start' }}>
          {person ? (
            <Appear key={cur!.id} y={14} spring>
              <Glass radius={24} style={{ height: 48, flexDirection: 'row', alignItems: 'center', paddingLeft: 5, paddingRight: 6, gap: 10 }}>
                <Press accessibilityRole="link" accessibilityLabel={`${person.name}'s profile`} hapticOn={null} scaleTo={0.98} onPress={() => router.push({ pathname: '/profile/[id]', params: { id: person.id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar id={person.id} size={38} />
                  <View>
                    <Txt style={{ fontFamily: font.black, fontSize: 16, lineHeight: 19 }}>{person.name}</Txt>
                    <Mono size={8} c="rgba(247,247,248,0.75)">{`${person.city} · ${localTime(person.city, Date.now())}`}</Mono>
                  </View>
                </Press>
                {!follows ? (
                  <Press accessibilityRole="button" onPress={() => repo.toggleFollowPerson(person.id)} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.paper, justifyContent: 'center', marginLeft: 4 }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.ink }}>Follow</Txt>
                  </Press>
                ) : (
                  <View style={{ width: 6 }} />
                )}
              </Glass>
            </Appear>
          ) : null}
          <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 30, lineHeight: 32, letterSpacing: -0.9, textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 18 }}>{chain.title}</Txt>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            <GlassChip>
              <Txt style={{ fontFamily: font.heavy, fontSize: 11 }}>{chain.mood}</Txt>
            </GlassChip>
            <GlassChip>
              <Mono size={9} c={color.paper}>{`LINK ${pad2(player.index + 1)} OF ${pad2(chain.length)}`}</Mono>
            </GlassChip>
            {!onCut ? (
              <GlassChip>
                <Mono size={9} c={color.paper}>OTHER TAKE</Mono>
              </GlassChip>
            ) : null}
            {following ? (
              <GlassChip>
                <IconBookmark size={12} c={color.paper} fill={color.paper} />
                <Mono size={9} c={color.paper}>FOLLOWING</Mono>
              </GlassChip>
            ) : null}
          </View>
        </View>

        <View style={{ position: 'absolute', left: 12, right: 12, bottom: stripBottom }}>
          <Filmstrip
            chain={chain}
            path={path}
            forks={forks}
            index={player.index}
            local={player.local}
            finished={finished}
            onSeek={player.seek}
            onCatch={catchIt}
            onFork={openFork}
            onCredits={() => router.push({ pathname: '/wrapped', params: { id: chain.id } })}
          />
        </View>
      </View>
      <SaveSheet visible={sheet === 'save'} onClose={() => setSheet(null)} chain={chain} path={path} index={player.index} onFrame={saveFrame} />
      <MoreSheet visible={sheet === 'more'} onClose={() => setSheet(null)} chain={chain} chat={chat} following={following} />
    </View>
  );
}

const compact = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

const styles = StyleSheet.create({
  rail: { width: 56, alignItems: 'center', justifyContent: 'center', gap: 3 },
  railLabel: { fontFamily: font.heavy, fontSize: 11, color: color.paper },
  pause: {
    position: 'absolute',
    left: '50%',
    top: '42%',
    marginLeft: -34,
    marginTop: -34,
  },
});
