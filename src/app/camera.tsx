import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Seam } from '@/components/Brand';
import { Button, RoundButton } from '@/components/Buttons';
import { Grain } from '@/components/Grain';
import { IconFlip, IconGhost, IconUpload } from '@/components/Icons';
import { extras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { MediaView } from '@/components/Media';
import { haptic, Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE, SCENES } from '@/data/mock';
import { linkById, pad2, pathOf, useChain, useRepo } from '@/data/store';
import type { Media } from '@/data/types';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const MIN = 2;
const MAX = 6;

type Phase = 'idle' | 'rec' | 'done';

/**
 * Your turn. The last frame of the previous link sits over the live camera as
 * a ghost, so you can line up the catch. 2 to 6 seconds.
 */
function CameraScreen() {
  const color = useColors();
  const { chainId, parentId, draft } = useLocalSearchParams<{ chainId: string; parentId: string; draft?: string }>();
  const fromDraft = draft ? extras.get().drafts.find((d) => d.id === draft) : undefined;
  const [caption, setCaption] = useState(fromDraft?.caption ?? '');
  const chain = useChain(chainId);
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const parent = chain && parentId && parentId !== 'none' ? linkById(chain, parentId) : undefined;
  const parentPerson = parent ? PEOPLE[parent.author] : undefined;
  const slotNumber = chain ? (parent ? pathOf(chain, parent.id).findIndex((l) => l.id === parent.id) + 2 : 1) : 1;

  const [camPerm, requestCam] = useCameraPermissions();
  const [micPerm, requestMic] = useMicrophonePermissions();
  const [standIn, setStandIn] = useState(Platform.OS === 'web');
  const [ready, setReady] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [ghost, setGhost] = useState(true);
  const [phase, setPhase] = useState<Phase>(fromDraft ? 'done' : 'idle');
  const [secs, setSecs] = useState(0);
  const [clip, setClip] = useState<{ media: Media; duration: number } | null>(
    fromDraft ? { media: fromDraft.uri ? { type: 'video', uri: fromDraft.uri } : { type: 'scene', scene: SCENES.youCounter }, duration: fromDraft.seconds } : null,
  );
  const [warn, setWarn] = useState<string | null>(null);
  const cam = useRef<CameraView>(null);
  const startedAt = useRef(0);
  const elapsed = useSharedValue(0);
  const scenePlay = useSharedValue(0);

  const granted = camPerm?.granted && !standIn;
  const asked = camPerm && !camPerm.granted && camPerm.canAskAgain === false;

  // Live timecode while recording.
  useEffect(() => {
    if (phase !== 'rec') return;
    const t = setInterval(() => {
      const s = (Date.now() - startedAt.current) / 1000;
      setSecs(s);
      if (s >= MAX) stop();
    }, 50);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Loop the stand-in take after it is recorded.
  useEffect(() => {
    if (phase === 'done' && clip?.media.type === 'scene') {
      scenePlay.value = 0;
      scenePlay.value = withRepeat(withTiming(1, { duration: clip.duration * 1000, easing: Easing.linear }), -1, false);
    } else if (phase === 'rec' && standIn) {
      scenePlay.value = 0;
      scenePlay.value = withTiming(1, { duration: MAX * 1000, easing: Easing.linear });
    } else if (phase === 'idle') {
      cancelAnimation(scenePlay);
      scenePlay.value = 0.05;
    }
  }, [phase, clip, standIn, scenePlay]);

  const start = async () => {
    setWarn(null);
    haptic.heavy();
    startedAt.current = Date.now();
    setSecs(0);
    setPhase('rec');
    elapsed.value = 0;
    elapsed.value = withTiming(MAX, { duration: MAX * 1000, easing: Easing.linear });
    if (granted && cam.current) {
      try {
        const res = await cam.current.recordAsync({ maxDuration: MAX });
        const d = Math.min(MAX, Math.max(MIN, (Date.now() - startedAt.current) / 1000));
        if (res?.uri) {
          setClip({ media: { type: 'video', uri: res.uri }, duration: Math.round(d * 10) / 10 });
          setPhase('done');
        }
      } catch {
        setWarn('Recording failed. Try again, or use a stand-in.');
        setPhase('idle');
      }
    }
  };

  function stop() {
    const s = (Date.now() - startedAt.current) / 1000;
    if (s < MIN) {
      haptic.tap();
      setWarn(`Keep going: at least ${MIN} seconds`);
      return;
    }
    haptic.thud();
    cancelAnimation(elapsed);
    elapsed.value = Math.min(MAX, s);
    if (granted && cam.current) {
      cam.current.stopRecording();
      // recordAsync resolves and moves us to "done".
    } else {
      setClip({ media: { type: 'scene', scene: SCENES.youCounter }, duration: Math.round(Math.min(MAX, s) * 10) / 10 });
      setPhase('done');
    }
  }

  const again = () => {
    haptic.tap();
    setClip(null);
    setPhase('idle');
    setSecs(0);
    elapsed.value = withTiming(0, { duration: 200 });
  };

  const fromLibrary = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], videoMaxDuration: MAX, allowsEditing: true, quality: 0.8 }).catch(() => null);
    const a = res && !res.canceled ? res.assets[0] : null;
    if (!a) return;
    const d = Math.min(MAX, Math.max(MIN, (a.duration ?? 4000) / 1000));
    if ((a.duration ?? 0) / 1000 > MAX) toast(`Trimmed to the first ${MAX} seconds`);
    setClip({ media: { type: 'video', uri: a.uri }, duration: Math.round(d * 10) / 10 });
    setPhase('done');
  };

  const saveDraft = () => {
    if (!chain || !clip) return;
    if (fromDraft) extras.dropDraft(fromDraft.id);
    extras.saveDraft({ chainId: chain.id, parentId: parent?.id ?? 'none', uri: clip.media.type === 'video' ? clip.media.uri : undefined, caption, seconds: clip.duration });
    toast('Saved to Drafts');
    router.back();
  };

  const useIt = () => {
    if (!chain || !clip) return;
    if (chain.closed) {
      toast('The starter closed this chain');
      return;
    }
    if (fromDraft) extras.dropDraft(fromDraft.id);
    const l = repo.addLink(chain.id, parent?.id ?? null, clip.media, clip.duration, caption.trim() || undefined);
    haptic.success();
    router.replace({ pathname: '/pass', params: { chainId: chain.id, linkId: l.id } });
  };

  const rec = phase === 'rec';
  const done = phase === 'done';
  const shown = done ? clip?.duration ?? 0 : secs;

  const dot = useSharedValue(62);
  useEffect(() => {
    dot.value = withTiming(rec ? 28 : 62, { duration: 220, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  }, [rec, dot]);
  const dotStyle = useAnimatedStyle(() => ({ width: dot.value, height: dot.value, borderRadius: 6 + ((dot.value - 28) / 34) * 25 }));
  const bar = useAnimatedStyle(() => ({ width: `${(elapsed.value / MAX) * 100}%` }));
  const tally = useSharedValue(1);
  useEffect(() => {
    tally.value = rec ? withRepeat(withSequence(withTiming(0.25, { duration: 500 }), withTiming(1, { duration: 500 })), -1) : 1;
  }, [rec, tally]);
  const tallyStyle = useAnimatedStyle(() => ({ opacity: tally.value }));

  const heading = done ? 'Nice catch' : rec ? 'Keep it moving' : parent ? 'Catch it on your left' : 'Start it off';
  const status = done ? `${shown.toFixed(1)}S · READY` : rec ? 'RECORDING' : `${MIN}–${MAX} SECONDS`;
  const tc = done ? `00:0${Math.floor(shown)}:${pad2(Math.round((shown % 1) * 24))}` : rec ? `REC 00:0${Math.floor(secs)}:${pad2(Math.floor((secs % 1) * 24))}` : 'STANDBY';

  if (!chain) return null;

  const camH = '72%';
  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <View style={{ height: camH, overflow: 'hidden', backgroundColor: '#24222A', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        {/* Viewfinder */}
        {done && clip ? (
          clip.media.type === 'video' ? <Playback uri={clip.media.uri} /> : <MediaView media={clip.media} progress={scenePlay} />
        ) : granted ? (
          <CameraView ref={cam} style={StyleSheet.absoluteFill} facing={facing} mode="video" mute={!micPerm?.granted} onCameraReady={() => setReady(true)} />
        ) : standIn ? (
          <MediaView media={{ type: 'scene', scene: SCENES.youCounter }} progress={scenePlay} />
        ) : null}

        {/* Ghost of the previous link's last frame */}
        {parent && ghost && !done ? (
          <Appear duration={200} to={0.38} pointerEvents="none" style={StyleSheet.absoluteFill}>
            <MediaView media={parent.media} still={0.93} grain={0} />
          </Appear>
        ) : null}
        {!done ? <Grain opacity={0.1} /> : null}

        {/* Thirds */}
        {!done ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[33.3, 66.6].map((p) => (
              <View key={`v${p}`} style={{ position: 'absolute', top: 0, bottom: 0, left: `${p}%`, width: StyleSheet.hairlineWidth, backgroundColor: color.t(0.18) }} />
            ))}
            {[33.3, 66.6].map((p) => (
              <View key={`h${p}`} style={{ position: 'absolute', left: 0, right: 0, top: `${p}%`, height: StyleSheet.hairlineWidth, backgroundColor: color.t(0.18) }} />
            ))}
          </View>
        ) : null}

        {/* Catch zone, left. Pass zone, right. */}
        {parent && !done ? (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: '34%', width: 120, height: 190 }}>
              <Corner style={{ left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 8 }} />
              <Corner style={{ right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 8 }} />
              <Corner style={{ left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 8 }} />
              <Corner style={{ right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 8 }} />
              <View style={[styles.tag, { position: 'absolute', left: 4, bottom: -32 }]}>
                <Mono c={color.blush}>CATCH IN</Mono>
              </View>
            </View>
            <View pointerEvents="none" style={[styles.tag, { position: 'absolute', right: 14, top: '50%' }]}>
              <Mono c={color.ash}>PASS OUT →</Mono>
            </View>
          </>
        ) : null}

        {/* Permission ask */}
        {!granted && !standIn && camPerm ? (
          <Appear style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 }]}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 26, letterSpacing: -0.8, textAlign: 'center' }}>Your camera catches the cup</Txt>
            <Txt v="body" style={{ textAlign: 'center' }}>
              MoodRiff records 2 to 6 seconds at a time, only while you hold record. Nothing is shared until you pass it on.
            </Txt>
            <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 10 }}>
              {!asked ? (
                <Button
                  height={50}
                  label="Allow camera"
                  onPress={async () => {
                    await requestCam();
                    await requestMic();
                  }}
                />
              ) : (
                <Txt v="body" style={{ textAlign: 'center', color: color.blush }}>Camera is off for MoodRiff. Turn it on in Settings.</Txt>
              )}
              <Button tone="outline" height={46} label="Use a stand-in clip" onPress={() => setStandIn(true)} />
            </View>
          </Appear>
        ) : null}

        {/* Top bar */}
        <View style={{ position: 'absolute', top: insets.top + 6, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton kind="close" label="Close camera" onPress={() => router.back()} />
          <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: 'rgba(21,20,25,0.7)', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: rec ? color.red : color.smoke }, tallyStyle]} />
            <Mono c={color.onRed} size={11}>{tc}</Mono>
          </View>
          {parent && !done ? (
            <Press
              accessibilityRole="switch"
              accessibilityState={{ checked: ghost }}
              accessibilityLabel="Ghost of the last frame"
              onPress={() => setGhost(!ghost)}
              style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: ghost ? color.red : color.w(0.16), backgroundColor: 'rgba(28,27,33,0.55)', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <IconGhost c={ghost ? color.onRed : color.ash} />
              <Txt style={{ fontFamily: font.bold, fontSize: 12, color: ghost ? color.onRed : color.ash }}>{`Ghost ${ghost ? 'on' : 'off'}`}</Txt>
            </Press>
          ) : (
            <View style={{ width: 44 }} />
          )}
        </View>
        {standIn && !done ? (
          <View style={[styles.tag, { position: 'absolute', alignSelf: 'center', top: insets.top + 58 }]}>
            <Mono c={color.ash} size={9}>STAND-IN CAMERA · PROTOTYPE</Mono>
          </View>
        ) : null}
      </View>

      {/* Controls */}
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Txt style={{ fontFamily: font.heavy, fontSize: 24, letterSpacing: -0.5 }}>{heading}</Txt>
          <Mono c={warn ? color.blush : color.ash}>{warn ?? status}</Mono>
        </View>
        {done ? (
          <TextInput
            value={caption}
            onChangeText={setCaption}
            maxLength={80}
            placeholder="Add a caption (optional)"
            placeholderTextColor={color.dim}
            style={{ marginTop: 10, height: 40, borderRadius: 20, paddingHorizontal: 14, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.semibold, fontSize: 14 }}
          />
        ) : null}
        <View style={{ marginTop: 12, height: 24, flexDirection: 'row', alignItems: 'center' }}>
          {parent ? (
            <>
              <View style={{ width: 64, height: 24, borderRadius: 5, backgroundColor: parent.author === 'you' ? color.red : parent.tone, paddingHorizontal: 6, justifyContent: 'center' }}>
                <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 10 }}>{parentPerson?.name}</Txt>
              </View>
              <Seam />
            </>
          ) : null}
          <View style={{ flex: 1, height: 24, borderRadius: 12, backgroundColor: color.w(0.1), overflow: 'hidden' }}>
            <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: color.red }, bar]} />
            <View style={{ position: 'absolute', left: `${(MIN / MAX) * 100}%`, top: 0, bottom: 0, width: 1, backgroundColor: color.smoke, opacity: 0.7 }} />
            <Txt style={[styles.tick, { left: `${(MIN / MAX) * 100}%`, paddingLeft: 4 }]}>2S</Txt>
            <Txt style={[styles.tick, { right: 4 }]}>6S</Txt>
            <Txt style={[styles.tick, { left: 6, color: color.ink }]}>{`LINK ${pad2(slotNumber)}`}</Txt>
          </View>
        </View>
        <View style={{ flex: 1, minHeight: 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ width: 96 }}>
            {done ? (
              <Press accessibilityRole="button" onPress={saveDraft} style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: color.w(0.1), justifyContent: 'center', alignSelf: 'flex-start' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 13, color: color.paper }}>Save draft</Txt>
              </Press>
            ) : !rec ? (
              <Press accessibilityRole="button" accessibilityLabel="Upload from your library" onPress={fromLibrary} style={{ width: 52, height: 52, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: color.w(0.16), alignItems: 'center', justifyContent: 'center', backgroundColor: color.w(0.08) }}>
                <IconUpload c={color.paper} />
                <Mono size={7} c={color.ash} style={{ marginTop: 2 }}>UPLOAD</Mono>
              </Press>
            ) : null}
          </View>
          <Press
            accessibilityRole="button"
            accessibilityLabel={rec ? 'Stop recording' : done ? 'Record again' : 'Start recording'}
            hapticOn={null}
            onPress={rec ? stop : done ? again : start}
            disabled={!granted && !standIn ? true : granted && !ready && !done}
            style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[{ backgroundColor: color.red }, dotStyle]} />
          </Press>
          <View style={{ width: 96, alignItems: 'flex-end' }}>
            {done ? (
              <Appear duration={200}>
                <Press accessibilityRole="button" onPress={useIt} hapticOn="thud" style={{ height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: color.paper, justifyContent: 'center' }}>
                  <Txt style={{ fontFamily: font.bold, fontSize: 14, color: color.ink }}>Use it</Txt>
                </Press>
              </Appear>
            ) : granted ? (
              <Press accessibilityLabel="Flip camera" onPress={() => setFacing(facing === 'back' ? 'front' : 'back')} disabled={rec} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: color.w(0.1), borderWidth: 1, borderColor: color.w(0.14), alignItems: 'center', justifyContent: 'center' }}>
                <IconFlip c={color.paper} />
              </Press>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

function Corner({ style }: { style: object }) {
  const color = useColors();
  return <View style={[{ position: 'absolute', width: 22, height: 22, borderColor: color.red }, style]} />;
}

function Playback({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />;
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(21,20,25,0.7)' },
  tick: { position: 'absolute', top: 6, fontFamily: font.mono, fontSize: 8, color: color.smoke },
});

/** Always dark: this screen sits on footage. */
export default function Camera() {
  return (
    <Dark>
      <CameraScreen />
    </Dark>
  );
}
