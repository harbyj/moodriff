import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import type { Media } from '@/data/types';
import { useUI } from '@/lib/ui';
import { Grain } from './Grain';
import { Scene } from './Scene';

/**
 * One link's footage. Stand-in scenes are drawn; recorded clips play as video.
 * `still` (0-1) freezes a frame, used for ghosts and paused frames.
 */
export function MediaView({
  media,
  progress,
  still,
  playing = true,
  grain,
}: {
  media: Media;
  progress?: SharedValue<number>;
  still?: number;
  playing?: boolean;
  grain?: number;
}) {
  if (media.type === 'scene') return <Scene spec={media.scene} progress={progress} still={still} grain={grain} />;
  return <VideoClip uri={media.uri} still={still} playing={playing} />;
}

function VideoClip({ uri, still, playing }: { uri: string; still?: number; playing: boolean }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
    p.muted = false;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { muted } = useUI();
  useEffect(() => {
    player.muted = muted;
  }, [muted, player]);
  useEffect(() => {
    if (status !== 'readyToPlay') return;
    if (still !== undefined) {
      player.pause();
      player.currentTime = Math.max(0, player.duration * still);
    } else if (playing) {
      player.play();
    } else {
      player.pause();
    }
  }, [status, still, playing, player]);
  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
      <Grain opacity={0.08} />
    </View>
  );
}
