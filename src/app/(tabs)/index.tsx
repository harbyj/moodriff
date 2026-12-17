import { Redirect, router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Wordmark } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { IconBell, IconBookmark, IconChat, IconDownload, IconPause, IconShare } from '@/components/Icons';
import { ClipStage } from '@/components/ClipStage';
import { EditBay } from '@/components/EditBay';
import { useNavHeight } from '@/components/NavBar';
import { Press } from '@/components/Press';
import { type Fork, Timeline } from '@/components/Timeline';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { forksOf, isFinished, pad2, pathOf, useSnapshot } from '@/data/store';
import type { Chain } from '@/data/types';
import { captureToPhotos, saveToPhotos } from '@/lib/save';
import { uiStore, useUI } from '@/lib/ui';
import { useChainClock } from '@/lib/useChainClock';
import { color, font } from '@/theme/tokens';

const SECTION_H = 176;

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

  const chains = useMemo(() => {
    const list = snap.chains;
    if (feed === 'friends') {
      const friends = new Set(['yuna', 'priya', 'lucas', 'amara', 'you']);
      return list.filter((c) => c.links.some((l) => friends.has(l.author)) || c.starter === 'you');
    }
    return list;
  }, [snap.chains, feed]);

  if (!snap.me.onboarded) return <Redirect href="/first-open" />;
  if (landscape && chains[active]) return <EditBay chain={chains[active]} />;

  const pageH = height - navH;
  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <FlatList
        data={chains}
        keyExtractor={(c) => c.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        getItemLayout={(_, i) => ({ length: pageH, offset: pageH * i, index: i })}
        onMomentumScrollEnd={(e) => setActive(Math.round(e.nativeEvent.contentOffset.y / pageH))}
        renderItem={({ item, index }) => (
          <ChainPage chain={item} height={pageH} active={focused && index === active} feed={feed} setFeed={setFeed} />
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
  const ui = useUI();
  const snap = useSnapshot();
  const path = useMemo(() => pathOf(chain, ui.via[chain.id]), [chain, ui.via]);
  const forks = useMemo(() => forksOf(chain, path), [chain, path]);
  const finished = isFinished(chain, path);
  const player = useChainClock(path, { active, onEnd: () => (finished ? router.push({ pathname: '/wrapped', params: { id: chain.id } }) : player.restart()) });
  const cur = player.current;
  const person = cur ? PEOPLE[cur.author] : undefined;
  const videoH = height - SECTION_H;
  const following = !!ui.following[chain.id];
  const onCut = !ui.via[chain.id];
  const unread = snap.activity.some((a) => a.unread);
  const chat = snap.conversations.find((c) => c.kind === 'chain' && c.chainId === chain.id);
  const chatUnread = snap.conversations.some((c) => c.unread > 0);
  const frame = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [capturing, setCapturing] = useState(false);
  const save = async () => {
    if (!cur) return;
    if (cur.media.type === 'video') {
      await saveToPhotos(cur.media.uri, 'Saved to Photos');
      return;
    }
    player.setPlaying(false);
    setCapturing(true);
    await new Promise((r) => setTimeout(r, 80));
    await captureToPhotos(frame.current, 'Frame saved to Photos');
    setCapturing(false);
  };

  const catchIt = () =>
    router.push({ pathname: '/camera', params: { chainId: chain.id, parentId: path[path.length - 1]?.id ?? 'none' } });
  const openFork = (f: Fork) => router.push({ pathname: '/takes', params: { chainId: chain.id, after: String(f.afterIndex) } });

  return (
    <View style={{ height, backgroundColor: color.ink }}>
      <View style={{ height: videoH, overflow: 'hidden', backgroundColor: '#2B2630' }}>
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
          hapticOn={null}
          scaleTo={1}
          onPress={() => player.setPlaying(!player.playing)}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0.8)', 'rgba(21,20,25,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120 + insets.top }} />
        <LinearGradient pointerEvents="none" colors={['rgba(21,20,25,0)', color.ink]} locations={[0, 0.94]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 280 }} />

        {!player.playing ? (
          <Appear duration={120} scale={0.85} pointerEvents="none" style={styles.pause}>
            <IconPause size={22} c={color.ink} />
          </Appear>
        ) : null}

        <View style={{ position: 'absolute', top: insets.top + 4, left: 20, right: 8, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Wordmark size={24} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {(['for', 'friends'] as const).map((k) => (
              <Press key={k} accessibilityRole="button" accessibilityState={{ selected: feed === k }} onPress={() => setFeed(k)} style={{ height: 44, paddingHorizontal: 8, justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 13, color: feed === k ? color.paper : color.smoke }}>{k === 'for' ? 'For you' : 'Friends'}</Txt>
              </Press>
            ))}
            <Press accessibilityLabel={chatUnread ? 'Chats, new messages' : 'Chats'} onPress={() => router.push('/inbox')} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <IconChat size={21} c={color.paper} />
              {chatUnread ? <View style={{ position: 'absolute', top: 10, right: 6, width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} /> : null}
            </Press>
            <Press accessibilityLabel={unread ? 'Activity, new' : 'Activity'} onPress={() => router.navigate('/you')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <IconBell c={color.paper} />
              {unread ? <View style={{ position: 'absolute', top: 11, right: 11, width: 7, height: 7, borderRadius: 4, backgroundColor: color.red }} /> : null}
            </Press>
          </View>
        </View>

        <View style={{ position: 'absolute', right: 12, bottom: 20, gap: 8, alignItems: 'center' }}>
          <Press accessibilityRole="button" accessibilityState={{ selected: following }} accessibilityLabel="Follow this chain" onPress={() => uiStore.toggleFollow(chain.id)} style={styles.rail}>
            <IconBookmark c={following ? color.red : color.paper} fill={following ? color.red : 'none'} />
            <Txt style={[styles.railLabel, { color: following ? color.red : color.paper }]}>{following ? 'Following' : 'Follow'}</Txt>
          </Press>
          <Press
            accessibilityRole="button"
            accessibilityLabel="Talk about this chain"
            onPress={() => chat && router.push({ pathname: '/chat/[id]', params: { id: chat.id } })}
            style={styles.rail}>
            <IconChat c={color.paper} />
            <Txt style={styles.railLabel}>{chat ? String(chat.messages.filter((m) => m.author !== 'system').length) : 'Chat'}</Txt>
          </Press>
          <Press accessibilityRole="button" accessibilityLabel="Save to Photos" onPress={save} style={styles.rail}>
            <IconDownload c={color.paper} />
            <Txt style={styles.railLabel}>Save</Txt>
          </Press>
          <Press
            accessibilityRole="button"
            accessibilityLabel="Share this chain"
            onPress={() => Share.share({ message: `“${chain.title}” on moodriff. Watch it, then catch the next link: https://moodriff.app/c/${chain.id}` })}
            style={styles.rail}>
            <IconShare c={color.paper} />
            <Txt style={styles.railLabel}>Share</Txt>
          </Press>
        </View>

        <View style={{ position: 'absolute', left: 20, right: 80, bottom: 22, gap: 8, alignItems: 'flex-start' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Mono c={color.blush}>{chain.title}</Mono>
            <View style={{ height: 20, paddingHorizontal: 8, borderRadius: 10, backgroundColor: 'rgba(247,247,248,0.14)', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.semibold, fontSize: 11 }}>{chain.mood}</Txt>
            </View>
            {!onCut ? <Mono c={color.ash} size={9}>· OTHER TAKE</Mono> : null}
          </View>
          {person ? (
            <Appear key={cur!.id} y={18} spring style={{ gap: 8 }}>
              <Press accessibilityRole="link" accessibilityLabel={`${person.name}'s profile`} hapticOn={null} scaleTo={0.98} onPress={() => router.push({ pathname: '/profile/[id]', params: { id: person.id } })} style={{ gap: 8 }}>
              <Txt v="display" style={{ lineHeight: 58 }}>{person.name}</Txt>
              <Mono c={color.ash}>{`LINK ${pad2(player.index + 1)} OF ${pad2(chain.length)} · ${person.city}`}</Mono>
              </Press>
            </Appear>
          ) : null}
        </View>
      </View>

      <View style={{ height: SECTION_H, paddingTop: 4 }}>
        <Timeline
          chain={chain}
          path={path}
          forks={forks}
          clock={player.clock}
          starts={player.starts}
          index={player.index}
          onSeek={player.seek}
          onCatch={catchIt}
          onFork={openFork}
        />
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: 8 }}>
          {finished ? (
            <Button tone="paper" height={50} label="See the end credits" onPress={() => router.push({ pathname: '/wrapped', params: { id: chain.id } })} />
          ) : (
            <Button chain height={50} label={`Catch link ${pad2(path.length + 1)}`} onPress={catchIt} />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', gap: 4 },
  railLabel: { fontFamily: font.bold, fontSize: 10, color: color.paper },
  pause: {
    position: 'absolute',
    left: '50%',
    top: '42%',
    marginLeft: -32,
    marginTop: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(247,247,248,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
