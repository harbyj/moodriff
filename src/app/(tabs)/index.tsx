import { Redirect, router, useFocusEffect } from 'expo-router';
import { Pop, Swap } from '@/components/Motion';
import * as ScreenOrientation from 'expo-screen-orientation';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Platform, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Filmstrip } from '@/components/Filmstrip';
import { Glass, GlassButton, GlassChip, Segmented } from '@/components/Glass';
import { LinkMark, Wordmark } from '@/components/Brand';
import { IconBookmark, IconClose, IconComment, IconDownload, IconMore, IconPause, IconSearch, IconShare, IconSpark } from '@/components/Icons';
import { Sheet } from '@/components/Sheet';
import { Thumb } from '@/components/Thumb';
import { extras, useExtras, VIBES } from '@/lib/extras';
import { MoreSheet } from '@/components/MoreSheet';
import { RiffBurst } from '@/components/RiffBurst';
import { SaveSheet } from '@/components/SaveSheet';
import { compactNum, viewsOf } from '@/data/views';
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
import { Dark, useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';


function WatchScreen() {
  const color = useColors();
  const snap = useSnapshot();
  const { height, width } = useWindowDimensions();
  const landscape = width > height;
  const navH = useNavHeight();
  const [feed, setFeed] = useState<Feed>('for');
  const ex = useExtras();
  const [picker, setPicker] = useState(false);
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
  const list = useRef<FlatList<Chain>>(null);
  const chains = useMemo(() => {
    let list = snap.chains.filter((c) => !ui.hidden[c.id] && !ex.blocked.includes(c.starter));
    if (feed === 'join') list = list.filter((c) => !c.closed && !isFinished(c, pathOf(c)));
    if (feed === 'following')
      list = list.filter((c) => ui.following[c.id] || c.starter === 'you' || c.links.some((l) => snap.follows[l.author] || l.author === 'you'));
    const v = ex.vibe;
    if (v === 'random') list = [...list].sort((a, b) => ((a.id.charCodeAt(1) * 7 + Date.now() / 60000) % 5) - ((b.id.charCodeAt(1) * 7 + Date.now() / 60000) % 5));
    else if (v === 'create') list = list.filter((c) => !c.closed && !isFinished(c, pathOf(c)));
    else if (v) list = list.filter((c) => c.vibes?.includes(v));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.chains, snap.follows, feed, ui.hidden, ui.following, ex.vibe, ex.blocked]);
  useEffect(() => {
    setActive(0);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [feed, ex.vibe]);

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
  const vibe = VIBES.find((v) => v.key === ex.vibe);

  const pageH = height;
  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <Swap k={`${feed}-${ex.vibe ?? 'all'}`} y={0} style={{ flex: 1 }}>
      <FlatList
        ref={list}
        data={chains}
        keyExtractor={(c) => c.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        getItemLayout={(_, i) => ({ length: pageH, offset: pageH * i, index: i })}
        onMomentumScrollEnd={(e) => setActive(Math.round(e.nativeEvent.contentOffset.y / pageH))}
        // Only the page on screen and its neighbours carry video, blur and controls.
        windowSize={3}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        removeClippedSubviews={Platform.OS !== 'web'}
        renderItem={({ item, index }) =>
          Math.abs(index - active) <= 1 ? (
            <ChainPage chain={item} height={pageH} active={(focused || !!ui.overlay) && index === active} />
          ) : (
            <View style={{ height: pageH, backgroundColor: color.ink }}>{item.links[0] ? <Thumb link={pathOf(item)[0] ?? item.links[0]} style={StyleSheet.absoluteFill} /> : null}</View>
          )
        }
        ListEmptyComponent={
          <View style={{ height: pageH, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: 14 }}>
            <Txt style={{ fontFamily: font.black, fontSize: 24, textAlign: 'center', letterSpacing: -0.6 }}>Nothing here yet</Txt>
            <Txt v="body" style={{ textAlign: 'center' }}>{feed === 'following' ? 'Follow people or chains and their links land here.' : 'Try another mood, or start a chain of your own.'}</Txt>
            <Press accessibilityRole="button" onPress={() => { extras.setVibe(null); setFeed('for'); }} style={{ height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: color.paper, justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 14, color: color.ink }}>Show everything</Txt>
            </Press>
          </View>
        }
      />
      </Swap>
      <WatchTop feed={feed} setFeed={setFeed} vibe={vibe?.label} onMood={() => setPicker(true)} />
      <Sheet visible={picker} onClose={() => setPicker(false)} title="WHAT ARE YOU IN THE MOOD FOR?">
        <View style={{ paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {VIBES.map((v, i) => {
            const on = ex.vibe === v.key;
            return (
              <Appear key={v.key} y={14} scale={0.96} delay={i * 30} style={{ width: '48.6%' }}>
              <Press
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  extras.setVibe(on ? null : v.key);
                  setPicker(false);
                }}
                style={{ padding: 14, borderRadius: 20, gap: 4, backgroundColor: on ? color.paper : color.w(0.07) }}>
                <Txt style={{ fontFamily: font.black, fontSize: 16, color: on ? color.ink : color.paper }}>{v.label}</Txt>
                <Txt style={{ fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: on ? color.dim : color.smoke }}>{v.line}</Txt>
              </Press>
              </Appear>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

const ChainPage = memo(function ChainPage({ chain, height, active }: { chain: Chain; height: number; active: boolean }) {
  const color = useColors();
  const ex = useExtras();
  const kept = !!ex.saved[chain.id];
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
  const views = cur ? viewsOf(snap, cur) : 0;
  useEffect(() => {
    if (active && cur) repo.view(cur.id);
  }, [active, cur, repo]);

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
  // The frame follows your finger, the next or previous link peeks in from
  // the side, and letting go glides it into place (or springs back).
  const drag = useRef(new Animated.Value(0)).current;
  const slid = useRef(false); // the next link change came from a slide: no whip-pan
  const pendingReset = useRef(false);
  const crossed = useRef(false);
  const edges = useRef({ prev: false, next: false, width });
  edges.current = { prev: player.index > 0, next: player.index < path.length - 1, width };
  useLayoutEffect(() => {
    if (pendingReset.current) {
      pendingReset.current = false;
      drag.setValue(0);
    }
    slid.current = false;
  }, [player.index, drag]);
  const snapBack = (v = 0) =>
    Animated.spring(drag, { toValue: 0, velocity: v, damping: 26, stiffness: 300, mass: 0.9, useNativeDriver: true }).start();
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          drag.stopAnimation();
          crossed.current = false;
        },
        onPanResponderMove: (_, g) => {
          const { prev, next, width: w } = edges.current;
          const open = g.dx < 0 ? next : prev;
          // Rubber band where there is nothing to slide to.
          const x = open ? g.dx : g.dx * 0.28;
          drag.setValue(x);
          const past = open && Math.abs(g.dx) > w * 0.28;
          if (past !== crossed.current) {
            crossed.current = past;
            if (past) haptic.tap();
          }
        },
        onPanResponderRelease: (_, g) => {
          swipedAt.current = Date.now();
          const { prev, next, width: w } = edges.current;
          const d: 1 | -1 = g.dx < 0 ? 1 : -1;
          const open = d === 1 ? next : prev;
          const go = open && (Math.abs(g.dx) > w * 0.28 || Math.abs(g.vx) > 0.45);
          if (!go) {
            snapBack(g.vx);
            if (!open && Math.abs(g.dx) > 40) step.current(d); // explains the end (toast / thud)
            return;
          }
          Animated.spring(drag, {
            toValue: -d * w,
            velocity: g.vx,
            damping: 30,
            stiffness: 260,
            mass: 0.9,
            overshootClamping: true,
            restDisplacementThreshold: 2,
            restSpeedThreshold: 2,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (!finished) return;
            slid.current = true;
            pendingReset.current = true;
            step.current(d);
          });
        },
        onPanResponderTerminate: () => snapBack(),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const prevLink = path[player.index - 1];
  const nextLink = path[player.index + 1];

  // Single tap pauses, double tap riffs.
  const lastTap = useRef(0);
  const wasPlaying = useRef(true);
  const onTap = (x: number, y: number) => {
    const now = Date.now();
    if (now - swipedAt.current < 400) return; // the end of a swipe is not a tap
    if (now - lastTap.current < 300) {
      // Second tap: undo the pause the first tap made, and riff.
      lastTap.current = 0;
      player.setPlaying(wasPlaying.current);
      riff(x, y);
      return;
    }
    // First tap acts at once (no waiting to see if a second tap follows).
    lastTap.current = now;
    wasPlaying.current = player.playing;
    player.setPlaying(!player.playing);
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
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drag }] }]}>
          {prevLink ? <Thumb link={prevLink} style={{ position: 'absolute', top: 0, bottom: 0, left: -width, width }} /> : null}
          {nextLink ? <Thumb link={nextLink} style={{ position: 'absolute', top: 0, bottom: 0, left: width, width }} /> : null}
        <View ref={frame} collapsable={false} style={StyleSheet.absoluteFill}>
          {cur ? <ClipStage link={cur} index={player.index} progress={player.local} playing={active && player.playing} whip={!slid.current} /> : null}
          {capturing && person ? (
            <View style={{ position: 'absolute', left: 16, bottom: 16, gap: 4 }}>
              <Wordmark size={20} />
              <Mono c={color.paper} size={9}>{`${chain.title} · LINK ${pad2(player.index + 1)} · ${person.name} · ${person.city}`}</Mono>
            </View>
          ) : null}
        </View>
        </Animated.View>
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

        <Glass radius={32} style={{ position: 'absolute', right: 14, bottom: stripBottom + 88 + 24, width: 62, paddingVertical: 14, alignItems: 'center', gap: 14 }}>
          <Press accessibilityRole="button" accessibilityState={{ selected: riffs.mine }} accessibilityLabel={`Riff, ${riffs.count}`} accessibilityHint="Tap again to undo" hapticOn={null} onPress={() => (riffs.mine ? (haptic.tap(), repo.unriff(chain.id)) : riff(width / 2, height * 0.4))} style={styles.rail}>
            <Pop value={riffs.count} to={1.35} style={{ height: 24, justifyContent: 'center' }}>
              <LinkMark width={30} first={color.paper} second={riffs.mine ? color.red : color.t(0.55)} tail={false} />
            </Pop>
            <Txt style={[styles.railLabel, riffs.mine && { color: color.blush }]}>{compact(riffs.count)}</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel={`Comments, ${comments}`} onPress={() => router.push({ pathname: '/comments', params: { chainId: chain.id, linkId: cur?.id ?? '' } })} style={styles.rail}>
            <IconComment c={color.paper} size={24} />
            <Txt style={styles.railLabel}>{comments ? compact(comments) : 'Say'}</Txt>
          </Press>
          <Press
            accessibilityRole="button"
            accessibilityState={{ selected: kept }}
            accessibilityLabel={kept ? 'Saved' : 'Save to your collection'}
            onPress={() => toast(extras.toggleSave(chain.id) ? 'Saved. Find it in You, Saved' : 'Removed from Saved')}
            style={styles.rail}>
            <Pop value={kept} to={1.3}>
              <IconBookmark c={color.paper} fill={kept ? color.paper : 'none'} size={24} />
            </Pop>
            <Txt style={styles.railLabel}>{kept ? 'Saved' : 'Save'}</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel="Download" onPress={() => setSheet('save')} style={styles.rail}>
            <IconDownload c={color.paper} size={24} />
            <Txt style={styles.railLabel}>Get</Txt>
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
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 16, lineHeight: 19 }}>{person.name}</Txt><Verified id={person.id} size={14} /></View>
                    <Mono size={8} c={color.t(0.75)}>{`${person.city} · ${localTime(person.city, Date.now())} · ${compactNum(views)} VIEWS`}</Mono>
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
            {chain.closed ? (
              <GlassChip>
                <Mono size={9} c={color.paper}>CLOSED</Mono>
              </GlassChip>
            ) : null}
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
      <MoreSheet visible={sheet === 'more'} onClose={() => setSheet(null)} chain={chain} link={cur} chat={chat} following={following} />
    </View>
  );
});

type Feed = 'for' | 'join' | 'following';

/** Feed switcher, mood and search float above every page of the feed. */
function WatchTop({ feed, setFeed, vibe, onMood }: { feed: Feed; setFeed: (f: Feed) => void; vibe?: string; onMood: () => void }) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 6, left: 16, right: 16, gap: 10 }}>
      <View pointerEvents="box-none" style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ height: 44, paddingLeft: 4, justifyContent: 'center' }}>
          <Wordmark size={25} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <GlassButton label="Pick a mood" onPress={onMood}>
            <IconSpark c={color.paper} active={!!vibe} />
          </GlassButton>
          <GlassButton label="Search" onPress={() => router.push('/search')}>
            <IconSearch c={color.paper} size={19} />
          </GlassButton>
        </View>
      </View>
      <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Segmented
          height={38}
          items={[
            { key: 'for', label: 'For you' },
            { key: 'join', label: 'Join in' },
            { key: 'following', label: 'Following' },
          ]}
          value={feed}
          onChange={setFeed}
        />
        {vibe ? (
          <Appear key={vibe} scale={0.8} spring>
          <Press accessibilityRole="button" accessibilityLabel={`Mood ${vibe}. Clear`} onPress={() => extras.setVibe(null)}>
            <Glass radius={19} tone="light" style={{ height: 38, paddingLeft: 12, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 12 }}>{vibe}</Txt>
              <IconClose size={14} c={color.paper} />
            </Glass>
          </Press>
          </Appear>
        ) : null}
      </View>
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

/** Always dark: this screen sits on footage. */
export default function Watch() {
  return (
    <Dark>
      <WatchScreen />
    </Dark>
  );
}
