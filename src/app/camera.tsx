import { CameraView, useCameraPermissions, useMicrophonePermissions, type VideoQuality } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated as RNAnimated, Easing as RNEasing, PanResponder, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

import { Appear } from '@/components/Appear';
import { Seam } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { Glass } from '@/components/Glass';
import { Grain } from '@/components/Grain';
import { IconClose, IconFastForward, IconFlash, IconFlip, IconGhost, IconGrid, IconMute, IconSliders, IconSound, IconSpark, IconTimer, IconUpload } from '@/components/Icons';
import { MediaView } from '@/components/Media';
import { Pop } from '@/components/Motion';
import { haptic, Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE, SCENES } from '@/data/mock';
import { linkById, pad2, pathOf, useChain, useRepo } from '@/data/store';
import type { Media } from '@/data/types';
import { extras } from '@/lib/extras';
import { reduced } from '@/lib/motion';
import { toast } from '@/lib/ui';
import { darkColors as color, font } from '@/theme/tokens';
import { Dark } from '@/theme/colors';
import { DualCameraView, dualSupported, type DualCameraHandle } from '../../modules/dual-camera';

const MIN = 2;
const MAX = 6;
const SHUTTER = 84;
const RING = 2 * Math.PI * 38;

type Phase = 'idle' | 'count' | 'rec' | 'flip' | 'rec2' | 'done';
type Mode = 'back' | 'front' | 'dual';

/** Colour looks. Previewed live as a tint; baked into the file once there's a render backend. */
const LOOKS = [
  { key: 'natural', label: 'Natural', tint: 'transparent' },
  { key: 'golden', label: 'Golden', tint: 'rgba(255,170,60,0.16)' },
  { key: 'cool', label: 'Cool', tint: 'rgba(70,140,255,0.14)' },
  { key: 'rose', label: 'Rose', tint: 'rgba(255,36,92,0.12)' },
  { key: 'fade', label: 'Fade', tint: 'rgba(240,235,225,0.16)' },
  { key: 'night', label: 'Night', tint: 'rgba(20,30,90,0.28)' },
] as const;
type LookKey = (typeof LOOKS)[number]['key'];

const LENSES = [
  { key: 0.5, label: '.5' },
  { key: 1, label: '1×' },
  { key: 2, label: '2' },
  { key: 3, label: '3' },
];
// expo-camera zoom is 0..1 of the device range; these feel right on recent iPhones.
const zoomFor = (x: number) => (x <= 1 ? 0 : x === 2 ? 0.06 : 0.12);

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Your turn. A full-screen viewfinder with the last frame of the previous link
 * as a ghost, a pro tool rail (flash, timer, speed, grid, ghost strength,
 * looks, quality), lenses, pinch to zoom, tap to focus, tap or hold to record.
 */
function CameraScreen() {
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
  const [mode, setMode] = useState<Mode>('back');
  const [pip, setPip] = useState<{ media: Media; duration: number } | null>(null);
  const [swapped, setSwapped] = useState(false);
  const [liveSwap, setLiveSwap] = useState(false);
  const dualCam = useRef<DualCameraHandle>(null);
  const [ghost, setGhost] = useState<0 | 1 | 2>(parent ? 1 : 0);
  const [flash, setFlash] = useState(false);
  const [timer, setTimer] = useState<0 | 3 | 10>(0);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [grid, setGrid] = useState(true);
  const [look, setLook] = useState<LookKey>('natural');
  const [panel, setPanel] = useState<null | 'looks' | 'more'>(null);
  const [quality, setQuality] = useState<VideoQuality>('1080p');
  const [stable, setStable] = useState(true);
  const [mic, setMic] = useState(true);
  const [mirror, setMirror] = useState(true);
  const [lens, setLens] = useState(1);
  const [zoom, setZoom] = useState(0);
  const [lenses, setLenses] = useState<string[]>([]);
  const [focusKey, setFocusKey] = useState(0);
  const [focusAt, setFocusAt] = useState<{ x: number; y: number } | null>(null);
  const [af, setAf] = useState<'on' | 'off'>('on');
  const [count, setCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [phase, setPhase] = useState<Phase>(fromDraft ? 'done' : 'idle');
  const [secs, setSecs] = useState(0);
  const [clip, setClip] = useState<{ media: Media; duration: number } | null>(
    fromDraft ? { media: fromDraft.uri ? { type: 'video', uri: fromDraft.uri } : { type: 'scene', scene: SCENES.youCounter }, duration: fromDraft.seconds } : null,
  );
  const [warn, setWarn] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const cam = useRef<CameraView>(null);
  const startedAt = useRef(0);
  const held = useRef(false);
  const elapsed = useSharedValue(0);
  const scenePlay = useSharedValue(0);

  const granted = camPerm?.granted && !standIn;
  const asked = camPerm && !camPerm.granted && camPerm.canAskAgain === false;
  const rec = phase === 'rec';
  const done = phase === 'done';
  const busy = rec || phase === 'count' || phase === 'flip' || phase === 'rec2';
  const dual = mode === 'dual';
  // Both cameras at the same moment: needs the dev build (native module).
  const nativeDual = dual && dualSupported && !!granted;
  const nativeDualRef = useRef(nativeDual);
  nativeDualRef.current = nativeDual;
  const tint = LOOKS.find((l) => l.key === look)!.tint;
  const ultraWide = lenses.find((l) => /ultra ?wide/i.test(l));

  // Live timecode while recording.
  useEffect(() => {
    if (phase !== 'rec' && phase !== 'rec2') return;
    const t = setInterval(() => {
      const s = (Date.now() - startedAt.current) / 1000;
      setSecs(s);
      if (phase === 'rec' && s >= MAX) stop();
    }, 50);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Self-timer countdown, then roll.
  useEffect(() => {
    if (phase !== 'count') return;
    if (count <= 0) {
      roll();
      return;
    }
    haptic.tap();
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, count]);

  // Loop the stand-in take after it is recorded.
  useEffect(() => {
    if (phase === 'done' && clip?.media.type === 'scene') {
      scenePlay.value = 0;
      scenePlay.value = withRepeat(withTiming(1, { duration: (clip.duration * 1000) / speed, easing: Easing.linear }), -1, false);
    } else if (phase === 'rec' && standIn) {
      scenePlay.value = 0;
      scenePlay.value = withTiming(1, { duration: MAX * 1000, easing: Easing.linear });
    } else if (phase === 'idle' || phase === 'count') {
      cancelAnimation(scenePlay);
      scenePlay.value = 0.05;
    }
  }, [phase, clip, standIn, scenePlay, speed]);

  const roll = async () => {
    setWarn(null);
    setPanel(null);
    haptic.heavy();
    startedAt.current = Date.now();
    setSecs(0);
    setPhase('rec');
    elapsed.value = 0;
    elapsed.value = withTiming(MAX, { duration: MAX * 1000, easing: Easing.linear });
    if (nativeDualRef.current) {
      try {
        await dualCam.current?.startRecording();
      } catch {
        setWarn('Dual camera not ready. Try again');
        setPhase('idle');
      }
      return;
    }
    if (granted && cam.current) {
      try {
        const res = await cam.current.recordAsync({ maxDuration: MAX });
        const d = Math.min(MAX, Math.max(MIN, (Date.now() - startedAt.current) / 1000));
        if (res?.uri) finishMain({ type: 'video', uri: res.uri }, Math.round(d * 10) / 10);
      } catch {
        setWarn('Recording failed. Try again');
        setPhase('idle');
      }
    }
  };

  const start = () => {
    setPanel(null);
    if (timer) {
      setCount(timer);
      setPhase('count');
    } else roll();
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
    if (nativeDualRef.current) {
      setPhase('flip');
      dualCam.current
        ?.stopRecording()
        .then((r) => {
          const d = Math.round(Math.min(MAX, Math.max(MIN, r.duration)) * 10) / 10;
          setClip({ media: { type: 'video', uri: r.back }, duration: d });
          setPip({ media: { type: 'video', uri: r.front }, duration: d });
          setPhase('done');
        })
        .catch(() => {
          setWarn('The recording didn’t save. Try again');
          setPhase('idle');
        });
    } else if (granted && cam.current) {
      cam.current.stopRecording();
    } else {
      finishMain({ type: 'scene', scene: SCENES.youCounter }, Math.round(Math.min(MAX, s) * 10) / 10);
    }
  }

  // Dual: the back camera takes the shot, then the front camera catches your
  // reaction for the same length. The two play together, picture in picture.
  function finishMain(media: Media, duration: number) {
    setClip({ media, duration });
    if (!dualRef.current) {
      setPhase('done');
      return;
    }
    setPhase('flip');
    setFacing('front');
    haptic.tap();
    setTimeout(() => rollFront(duration), granted ? 900 : 700);
  }

  async function rollFront(duration: number) {
    startedAt.current = Date.now();
    setSecs(0);
    setPhase('rec2');
    haptic.heavy();
    elapsed.value = 0;
    elapsed.value = withTiming(duration, { duration: duration * 1000, easing: Easing.linear });
    if (granted && cam.current) {
      try {
        const res = await cam.current.recordAsync({ maxDuration: Math.max(MIN, Math.ceil(duration)) });
        if (res?.uri) setPip({ media: { type: 'video', uri: res.uri }, duration });
      } catch {
        setWarn('Front camera missed it. You still have the main shot');
      }
      setPhase('done');
      setFacing('back');
    } else {
      setTimeout(() => {
        setPip({ media: { type: 'scene', scene: SCENES.seoulWindow }, duration });
        setPhase('done');
        setFacing('back');
        haptic.thud();
      }, duration * 1000);
    }
  }

  const again = () => {
    haptic.tap();
    setClip(null);
    setPip(null);
    setSwapped(false);
    setFacing(mode === 'front' ? 'front' : 'back');
    setPhase('idle');
    setSecs(0);
    setPanel(null);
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

  const pickLens = (x: number) => {
    setLens(x);
    setZoom(zoomFor(x));
  };
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const dualRef = useRef(false);
  dualRef.current = dual;
  const pickMode = (m: Mode) => {
    if (busyRef.current) return;
    haptic.tap();
    setMode(m);
    setFacing(m === 'front' ? 'front' : 'back');
    setLens(1);
    setZoom(0);
  };
  const flip = () => {
    if (busyRef.current) return;
    if (nativeDualRef.current) {
      haptic.tap();
      setLiveSwap((v) => !v);
      return;
    }
    pickMode(mode === 'front' ? 'back' : 'front');
  };

  // Pinch to zoom, tap to focus, double tap to flip.
  const pinch = useRef({ d0: 0, z0: 0, lastTap: 0, moved: false });
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          pinch.current.d0 = 0;
          pinch.current.moved = false;
        },
        onPanResponderMove: (e, g) => {
          const t = e.nativeEvent.touches;
          if (t.length === 2) {
            const d = Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
            if (!pinch.current.d0) {
              pinch.current.d0 = d;
              pinch.current.z0 = zoomRef.current;
            }
            pinch.current.moved = true;
            setZoom(Math.max(0, Math.min(1, pinch.current.z0 + (d - pinch.current.d0) / 900)));
          } else if (Math.abs(g.dx) + Math.abs(g.dy) > 10) pinch.current.moved = true;
        },
        onPanResponderRelease: (e) => {
          if (pinch.current.moved) return;
          const now = Date.now();
          if (now - pinch.current.lastTap < 280) {
            pinch.current.lastTap = 0;
            flip();
            return;
          }
          pinch.current.lastTap = now;
          const { locationX: x, locationY: y } = e.nativeEvent;
          setFocusAt({ x, y });
          setFocusKey((k) => k + 1);
          // Nudge autofocus so the camera refocuses.
          setAf('off');
          setTimeout(() => setAf('on'), 60);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Shutter: square when recording, progress ring fills to 6s.
  const dot = useSharedValue(66);
  useEffect(() => {
    dot.value = withTiming(rec || phase === 'rec2' ? 30 : 66, { duration: 220, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  }, [rec, phase, dot]);
  const dotStyle = useAnimatedStyle(() => ({ width: dot.value, height: dot.value, borderRadius: 8 + ((dot.value - 30) / 36) * 25 }));
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: RING * (1 - elapsed.value / MAX) }));
  const tally = useSharedValue(1);
  useEffect(() => {
    tally.value = rec || phase === 'rec2' ? withRepeat(withSequence(withTiming(0.25, { duration: 500 }), withTiming(1, { duration: 500 })), -1) : 1;
  }, [rec, phase, tally]);
  const tallyStyle = useAnimatedStyle(() => ({ opacity: tally.value }));
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: elapsed.value / MAX }] }));

  const shown = done ? clip?.duration ?? 0 : secs;
  const tc = done ? `00:0${Math.floor(shown)}:${pad2(Math.round((shown % 1) * 24))}` : rec || phase === 'rec2' ? `00:0${Math.floor(secs)}:${pad2(Math.floor((secs % 1) * 24))}` : quality === '2160p' ? '4K · 30' : quality === '720p' ? '720P · 30' : 'HD · 30';
  const hint = warn ?? (done ? `${shown.toFixed(1)}S · ${speed === 1 ? 'READY' : `${speed}× SPEED`}` : phase === 'rec2' ? 'FRONT CAMERA · RECORDING YOU' : phase === 'flip' ? (nativeDual ? 'SAVING BOTH CLIPS' : 'SWITCHING TO FRONT') : rec ? (nativeDual ? 'BOTH CAMERAS RECORDING · TAP TO STOP' : dual ? 'BACK CAMERA · TAP TO STOP, THEN YOU' : 'RECORDING · TAP TO STOP') : dual && phase === 'idle' ? (nativeDual ? 'DUAL · BOTH CAMERAS AT ONCE · DOUBLE TAP TO SWAP' : 'DUAL · BACK, THEN YOU · DEV BUILD RECORDS BOTH AT ONCE') : phase === 'count' ? 'GET READY · TAP TO CANCEL' : parent ? 'CATCH IT ON YOUR LEFT · TAP OR HOLD' : 'START IT OFF · TAP OR HOLD');

  if (!chain) return null;

  const ctrlH = insets.bottom + 178;
  const standScale = 1 + zoom * 2.2;
  const lookLabel = LOOKS.find((l) => l.key === look)!.label;
  const cycleSpeed = () => setSpeed(speed === 1 ? 2 : speed === 2 ? 0.5 : 1);

  const rail: { key: string; label: string; icon: ReactNode; on?: boolean; value?: string; press: () => void; show?: boolean }[] = done
    ? [
        { key: 'look', label: 'Look', icon: <IconSpark size={21} c={color.paper} active={look !== 'natural'} />, on: panel === 'looks', value: look === 'natural' ? undefined : lookLabel, press: () => setPanel(panel === 'looks' ? null : 'looks') },
        { key: 'speed', label: 'Speed', icon: <IconFastForward size={20} c={color.paper} />, on: speed !== 1, value: `${speed}×`, press: cycleSpeed },
        { key: 'sound', label: muted ? 'Muted' : 'Sound', icon: muted ? <IconMute size={21} c={color.paper} /> : <IconSound size={21} c={color.paper} />, on: muted, press: () => setMuted(!muted) },
      ]
    : [
        { key: 'flip', label: 'Flip', icon: <IconFlip size={21} c={color.paper} />, press: flip, show: !busy },
        { key: 'flash', label: facing === 'front' ? 'Ring light' : 'Flash', icon: <IconFlash size={21} c={flash ? '#FFD84D' : color.paper} active={flash} />, on: flash, press: () => setFlash(!flash) },
        { key: 'timer', label: 'Timer', icon: <IconTimer size={21} c={color.paper} />, on: !!timer, value: timer ? `${timer}s` : undefined, press: () => setTimer(timer === 0 ? 3 : timer === 3 ? 10 : 0), show: !busy },
        { key: 'speed', label: 'Speed', icon: <IconFastForward size={20} c={color.paper} />, on: speed !== 1, value: `${speed}×`, press: cycleSpeed, show: !busy },
        { key: 'grid', label: 'Grid', icon: <IconGrid size={20} c={color.paper} />, on: grid, press: () => setGrid(!grid) },
        { key: 'ghost', label: 'Ghost', icon: <IconGhost size={21} c={color.paper} />, on: ghost > 0, value: ghost === 0 ? 'Off' : ghost === 1 ? 'Soft' : 'Strong', press: () => setGhost(((ghost + 1) % 3) as 0 | 1 | 2), show: !!parent },
        { key: 'look', label: 'Look', icon: <IconSpark size={21} c={color.paper} active={look !== 'natural'} />, on: panel === 'looks' || look !== 'natural', press: () => setPanel(panel === 'looks' ? null : 'looks'), show: !busy },
        { key: 'more', label: 'More settings', icon: <IconSliders size={21} c={color.paper} />, on: panel === 'more', press: () => setPanel(panel === 'more' ? null : 'more'), show: !busy },
      ];

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      {/* Viewfinder */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden', backgroundColor: '#1C1B21' }}>
        {done && clip ? (
          <Take take={swapped && pip ? pip : clip} rate={speed} muted={muted} progress={scenePlay} />
        ) : nativeDual ? (
          <DualCameraView
            ref={dualCam}
            style={StyleSheet.absoluteFill}
            swapped={liveSwap}
            muted={!mic}
            torch={flash}
            pipTop={insets.top + 96}
            onReady={() => setReady(true)}
            onError={(e) => {
              setWarn(e.nativeEvent.message);
              setMode('back');
            }}
          />
        ) : granted ? (
          <CameraView
            ref={cam}
            style={StyleSheet.absoluteFill}
            facing={facing}
            mode="video"
            mute={!micPerm?.granted || !mic}
            zoom={zoom}
            enableTorch={flash && facing === 'back'}
            videoQuality={quality}
            videoStabilizationMode={stable ? 'auto' : 'off'}
            mirror={facing === 'front' && mirror}
            autofocus={af}
            selectedLens={lens === 0.5 && ultraWide ? ultraWide : undefined}
            onAvailableLensesChanged={(e) => setLenses(e.lenses.map((l) => l.deviceType))}
            onCameraReady={() => setReady(true)}
          />
        ) : standIn ? (
          <View style={[StyleSheet.absoluteFill, { transform: [{ scale: lens === 0.5 ? 0.92 : standScale }, { scaleX: facing === 'front' && mirror ? -1 : 1 }] }]}>
            <MediaView media={{ type: 'scene', scene: facing === 'front' ? SCENES.seoulWindow : SCENES.youCounter }} progress={scenePlay} />
          </View>
        ) : null}

        {/* Dual: the other camera, picture in picture */}
        {dual && !nativeDual && (phase === 'rec2' || phase === 'flip') && clip ? (
          <Appear y={0} scale={0.8} style={{ position: 'absolute', left: 14, top: insets.top + 96, width: 104, height: 140, borderRadius: 22, overflow: 'hidden', borderWidth: 2.5, borderColor: color.paper }}>
            <MediaView media={clip.media} still={0.7} grain={0} />
            <Mono size={7} c={color.paper} style={{ position: 'absolute', left: 8, bottom: 6 }}>BACK ✓</Mono>
          </Appear>
        ) : null}
        {dual && !nativeDual && phase === 'flip' ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)' }]}>
            <Appear y={10} style={{ alignItems: 'center', gap: 6 }}>
              <Txt style={{ fontFamily: font.black, fontSize: 30, letterSpacing: -0.8, color: color.paper }}>Now you</Txt>
              <Mono c={color.paper}>FRONT CAMERA · SAME LENGTH</Mono>
            </Appear>
          </View>
        ) : null}
        {done && pip ? (
          <Press accessibilityRole="button" accessibilityLabel="Swap the two cameras" onPress={() => setSwapped(!swapped)} style={{ position: 'absolute', left: 14, top: insets.top + 96, width: 104, height: 140, borderRadius: 22, overflow: 'hidden', borderWidth: 2.5, borderColor: color.paper }}>
            <Take take={swapped ? clip! : pip} rate={speed} muted progress={scenePlay} />
            <Mono size={7} c={color.paper} style={{ position: 'absolute', left: 8, bottom: 6 }}>TAP TO SWAP</Mono>
          </Press>
        ) : null}

        {/* Look tint */}
        {tint !== 'transparent' ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} /> : null}

        {/* Ghost of the previous link's last frame */}
        {parent && ghost && !done && phase !== 'rec2' && phase !== 'flip' ? (
          <Appear key={ghost} duration={200} to={ghost === 1 ? 0.3 : 0.55} pointerEvents="none" style={StyleSheet.absoluteFill}>
            <MediaView media={parent.media} still={0.93} grain={0} />
          </Appear>
        ) : null}
        {!done ? <Grain opacity={0.08} /> : null}

        {/* Gestures */}
        {!done && (granted || standIn) ? <View {...responder.panHandlers} style={StyleSheet.absoluteFill} /> : null}

        {/* Thirds */}
        {grid && !done ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[33.3, 66.6].map((p) => (
              <View key={`v${p}`} style={{ position: 'absolute', top: 0, bottom: 0, left: `${p}%`, width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.28)' }} />
            ))}
            {[33.3, 66.6].map((p) => (
              <View key={`h${p}`} style={{ position: 'absolute', left: 0, right: 0, top: `${p}%`, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.28)' }} />
            ))}
          </View>
        ) : null}

        {/* Catch zone, left */}
        {parent && !done && !busy ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 16, top: '36%', width: 116, height: 180 }}>
            <Corner style={{ left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 10 }} />
            <Corner style={{ right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 10 }} />
            <Corner style={{ left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 10 }} />
            <Corner style={{ right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 10 }} />
            <Mono c={color.blush} size={8} style={{ position: 'absolute', left: 2, bottom: -20 }}>CATCH IN</Mono>
          </View>
        ) : null}

        {/* Focus ring */}
        {focusAt && !done ? <FocusRing key={focusKey} x={focusAt.x} y={focusAt.y} /> : null}

        {/* Front ring light */}
        {flash && facing === 'front' && !done ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 26, borderColor: 'rgba(255,250,240,0.92)', borderRadius: 30 }]} /> : null}

        {/* Countdown */}
        {phase === 'count' ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' }]}>
            <Pop value={count} to={1.3}>
              <Txt style={{ fontFamily: font.black, fontSize: 140, lineHeight: 150, color: color.paper, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 20 }}>{count || ''}</Txt>
            </Pop>
          </View>
        ) : null}

        {/* Permission ask */}
        {!granted && !standIn && camPerm ? (
          <Appear style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12, backgroundColor: color.ink }]}>
            <Txt style={{ fontFamily: font.heavy, fontSize: 26, letterSpacing: -0.8, textAlign: 'center' }}>Your camera catches the cup</Txt>
            <Txt v="body" style={{ textAlign: 'center' }}>MoodRiff records 2 to 6 seconds at a time, only while you record. Nothing is shared until you pass it on.</Txt>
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

        {/* Top: close, timecode, progress */}
        <View style={{ position: 'absolute', top: insets.top + 6, left: 12, right: 12, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Press accessibilityRole="button" accessibilityLabel="Close camera" onPress={() => (done && clip && !fromDraft ? setLeaving(true) : router.back())} hitSlop={6}>
              <Glass radius={22} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <IconClose c={color.paper} />
              </Glass>
            </Press>
            <Glass radius={17} style={{ height: 34, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: rec || phase === 'rec2' ? color.red : color.smoke }, tallyStyle]} />
              <Mono c={color.paper} size={11}>{rec || phase === 'rec2' ? `REC ${tc}` : tc}</Mono>
            </Glass>
            <Glass radius={17} style={{ height: 34, paddingHorizontal: 12, justifyContent: 'center' }}>
              <Mono c={color.paper} size={9}>{`LINK ${pad2(slotNumber)}`}</Mono>
            </Glass>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {parent ? (
              <>
                <Glass radius={8} style={{ height: 22, paddingHorizontal: 8, justifyContent: 'center' }}>
                  <Txt numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 10, color: color.paper }}>{parentPerson?.name}</Txt>
                </Glass>
                <Seam h={12} />
              </>
            ) : null}
            <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' }}>
              <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, backgroundColor: color.red, transformOrigin: 'left' }, bar]} />
              <View style={{ position: 'absolute', left: `${(MIN / MAX) * 100}%`, top: 0, bottom: 0, width: 2, backgroundColor: color.paper }} />
            </View>
            <Mono size={8} c={color.paper}>6S</Mono>
          </View>
        </View>

        {/* Right tool rail */}
        <View style={{ position: 'absolute', right: 10, top: insets.top + 96 }}>
          <Glass radius={26} style={{ paddingVertical: 6, width: 52, alignItems: 'center', gap: 2 }}>
            {rail
              .filter((r) => r.show !== false)
              .map((r) => (
                <Press key={r.key} accessibilityRole="button" accessibilityLabel={r.label} accessibilityState={{ selected: !!r.on }} onPress={r.press} style={{ width: 44, minHeight: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 1, backgroundColor: r.on ? 'rgba(255,255,255,0.16)' : 'transparent' }}>
                  {r.icon}
                  {r.value ? <Mono size={7} c={color.paper}>{r.value.toUpperCase()}</Mono> : null}
                </Press>
              ))}
          </Glass>
        </View>

        {/* Lenses */}
        {!done ? (
          <View style={{ position: 'absolute', bottom: ctrlH + 6, alignSelf: 'center' }}>
            <Glass radius={20} style={{ flexDirection: 'row', padding: 4, gap: 2 }}>
              {LENSES.filter((l) => facing === 'back' || l.key === 1).map((l) => {
                const on = lens === l.key;
                const live = on && zoom > zoomFor(l.key) + 0.01 ? `${(l.key + zoom * 8).toFixed(1)}×` : on ? `${l.key === 0.5 ? '.5' : l.key}×` : l.label;
                return (
                  <Press key={l.key} accessibilityRole="button" accessibilityLabel={`${l.key} times zoom`} onPress={() => pickLens(l.key)} style={{ minWidth: 34, height: 34, borderRadius: 17, paddingHorizontal: on ? 8 : 0, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'rgba(255,255,255,0.2)' : 'transparent' }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: on ? 13 : 11.5, color: on ? '#FFD84D' : color.paper }}>{live}</Txt>
                  </Press>
                );
              })}
            </Glass>
          </View>
        ) : null}

        {standIn && !done && phase === 'idle' ? (
          <Glass radius={10} style={{ position: 'absolute', left: 14, bottom: ctrlH + 12, height: 24, paddingHorizontal: 8, justifyContent: 'center' }}>
            <Mono c={color.ash} size={7}>STAND-IN CAMERA</Mono>
          </Glass>
        ) : null}

        {/* Panels */}
        {panel === 'looks' ? (
          <Appear y={14} style={{ position: 'absolute', left: 10, right: 70, bottom: done ? ctrlH + 6 : ctrlH + 56 }}>
            <Glass radius={22} style={{ paddingVertical: 10 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, gap: 8 }}>
                {LOOKS.map((l) => {
                  const on = look === l.key;
                  return (
                    <Press key={l.key} accessibilityRole="button" accessibilityLabel={`${l.label} look`} accessibilityState={{ selected: on }} onPress={() => setLook(l.key)} style={{ alignItems: 'center', gap: 5 }}>
                      <View style={{ width: 54, height: 54, borderRadius: 16, overflow: 'hidden', borderWidth: 2, borderColor: on ? color.paper : 'transparent' }}>
                        <MediaView media={parent?.media ?? { type: 'scene', scene: SCENES.youCounter }} still={0.5} grain={0} />
                        <View style={[StyleSheet.absoluteFill, { backgroundColor: l.tint }]} />
                      </View>
                      <Mono size={7} c={on ? color.paper : color.ash}>{l.label.toUpperCase()}</Mono>
                    </Press>
                  );
                })}
              </ScrollView>
            </Glass>
          </Appear>
        ) : null}
        {panel === 'more' && !done ? (
          <Appear y={14} style={{ position: 'absolute', left: 10, right: 70, bottom: ctrlH + 56 }}>
            <Glass radius={22} style={{ padding: 14, gap: 12 }}>
              <Opt label="Quality" items={[['720p', '720'], ['1080p', 'HD'], ['2160p', '4K']]} value={quality} onChange={(v) => setQuality(v as VideoQuality)} />
              <Opt label="Stabilise" items={[['on', 'On'], ['off', 'Off']]} value={stable ? 'on' : 'off'} onChange={(v) => setStable(v === 'on')} />
              <Opt label="Sound" items={[['on', 'Mic on'], ['off', 'Mic off']]} value={mic ? 'on' : 'off'} onChange={(v) => setMic(v === 'on')} />
              <Opt label="Selfie" items={[['on', 'Mirror'], ['off', 'True']]} value={mirror ? 'on' : 'off'} onChange={(v) => setMirror(v === 'on')} />
            </Glass>
          </Appear>
        ) : null}
      </View>

      {/* Controls */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: ctrlH, paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 6 }}>
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.8)']} locations={[0, 0.4, 1]} style={{ position: 'absolute', left: 0, right: 0, top: -40, bottom: 0 }} />
        <Mono c={warn ? color.blush : color.paper} size={8} style={{ alignSelf: 'center', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 6 }}>{hint}</Mono>
        {done ? (
          <View style={{ marginTop: 10, gap: 10 }}>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              maxLength={80}
              placeholder="Add a caption (optional)"
              placeholderTextColor={color.dim}
              style={{ height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: color.w(0.08), borderWidth: 1, borderColor: color.w(0.1), color: color.paper, fontFamily: font.semibold, fontSize: 14, outlineStyle: 'none' } as object}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Press accessibilityRole="button" onPress={again} style={{ flex: 1, height: 50, borderRadius: 25, backgroundColor: color.w(0.1), alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 14 }}>Retake</Txt>
              </Press>
              <Press accessibilityRole="button" onPress={saveDraft} style={{ flex: 1, height: 50, borderRadius: 25, backgroundColor: color.w(0.1), alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 14 }}>Save draft</Txt>
              </Press>
              <Appear duration={200} style={{ flex: 1.3 }}>
                <Press accessibilityRole="button" onPress={useIt} hapticOn="thud" style={{ height: 50, borderRadius: 25, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt style={{ fontFamily: font.heavy, fontSize: 15, color: color.ink }}>Use it</Txt>
                </Press>
              </Appear>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ width: 64 }}>
              {!busy ? (
                <Press accessibilityRole="button" accessibilityLabel="Upload from your library" onPress={fromLibrary} style={{ width: 52, height: 52, borderRadius: 16, borderWidth: 2, borderColor: color.w(0.5), alignItems: 'center', justifyContent: 'center', backgroundColor: color.w(0.08) }}>
                  <IconUpload c={color.paper} />
                </Press>
              ) : null}
            </View>
            <Press
              accessibilityRole="button"
              accessibilityLabel={rec ? 'Stop recording' : phase === 'count' ? 'Cancel timer' : 'Start recording'}
              hapticOn={null}
              scaleTo={0.92}
              onPress={() => {
                if (held.current) return;
                if (rec) stop();
                else if (phase === 'count') {
                  setPhase('idle');
                  setCount(0);
                } else start();
              }}
              onLongPress={() => {
                if (phase !== 'idle') return;
                held.current = true;
                roll();
              }}
              onPressOut={() => {
                if (held.current) {
                  held.current = false;
                  setTimeout(() => stop(), 0);
                }
              }}
              delayLongPress={260}
              disabled={!granted && !standIn ? true : granted && !ready}
              style={{ width: SHUTTER, height: SHUTTER, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={SHUTTER} height={SHUTTER} style={StyleSheet.absoluteFill}>
                <Circle cx={SHUTTER / 2} cy={SHUTTER / 2} r={38} stroke="rgba(255,255,255,0.9)" strokeWidth={4} fill="none" />
                <AnimatedCircle cx={SHUTTER / 2} cy={SHUTTER / 2} r={38} stroke={color.red} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${RING} ${RING}`} animatedProps={ringProps} transform={`rotate(-90 ${SHUTTER / 2} ${SHUTTER / 2})`} />
              </Svg>
              <Animated.View style={[{ backgroundColor: color.red }, dotStyle]} />
              {timer && phase === 'idle' ? (
                <View pointerEvents="none" style={{ position: 'absolute' }}>
                  <Mono c={color.onRed} size={11}>{`${timer}S`}</Mono>
                </View>
              ) : null}
            </Press>
            <View style={{ width: 64, alignItems: 'flex-end' }}>
              {!busy ? (
                <Press accessibilityRole="button" accessibilityLabel="Flip camera" onPress={flip} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: color.w(0.1), borderWidth: 1, borderColor: color.w(0.14), alignItems: 'center', justifyContent: 'center' }}>
                  <IconFlip c={color.paper} />
                </Press>
              ) : null}
            </View>
          </View>
        )}
        {!done ? (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, opacity: busy ? 0.35 : 1 }}>
            {(['back', 'front', 'dual'] as Mode[]).map((m) => {
              const on = mode === m;
              return (
                <Press key={m} accessibilityRole="button" accessibilityLabel={`${m} camera`} accessibilityState={{ selected: on }} disabled={busy} onPress={() => pickMode(m)} style={{ height: 30, paddingHorizontal: 14, borderRadius: 15, justifyContent: 'center', backgroundColor: on ? 'rgba(255,255,255,0.18)' : 'transparent' }}>
                  <Txt style={{ fontFamily: font.heavy, fontSize: 12.5, letterSpacing: 0.6, color: on ? '#FFD84D' : color.paper }}>{m === 'back' ? 'BACK' : m === 'front' ? 'FRONT' : 'DUAL'}</Txt>
                </Press>
              );
            })}
          </View>
        ) : null}
      </View>
      {leaving ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', padding: 12, paddingBottom: insets.bottom + 12 }]}>
          <Appear y={30}>
            <View style={{ borderRadius: 28, backgroundColor: color.panel, padding: 20, gap: 10 }}>
              <Txt style={{ fontFamily: font.black, fontSize: 22, letterSpacing: -0.5 }}>Keep this take?</Txt>
              <Txt style={{ fontFamily: font.semibold, fontSize: 14, lineHeight: 19, color: color.ash, marginBottom: 6 }}>Save it to Drafts and finish it later, or throw it away.</Txt>
              <Button tone="paper" height={50} label="Save to Drafts" onPress={saveDraft} />
              <Button tone="outline" height={50} label="Discard take" onPress={() => router.back()} />
              <Press accessibilityRole="button" onPress={() => setLeaving(false)} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 14, color: color.ash }}>Keep editing</Txt>
              </Press>
            </View>
          </Appear>
        </View>
      ) : null}
    </View>
  );
}

function Opt({ label, items, value, onChange }: { label: string; items: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <Mono size={8} c={color.ash}>{label.toUpperCase()}</Mono>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {items.map(([k, l]) => {
          const on = value === k;
          return (
            <Press key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(k)} style={{ height: 30, paddingHorizontal: 11, borderRadius: 15, justifyContent: 'center', backgroundColor: on ? color.paper : 'rgba(255,255,255,0.1)' }}>
              <Txt style={{ fontFamily: font.heavy, fontSize: 12, color: on ? color.ink : color.paper }}>{l}</Txt>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

function FocusRing({ x, y }: { x: number; y: number }) {
  const v = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    haptic.tap();
    RNAnimated.sequence([
      RNAnimated.timing(v, { toValue: 1, duration: reduced() ? 0 : 220, easing: RNEasing.out(RNEasing.cubic), useNativeDriver: true }),
      RNAnimated.delay(700),
      RNAnimated.timing(v, { toValue: 2, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [v]);
  return (
    <RNAnimated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - 36,
        top: y - 36,
        width: 72,
        height: 72,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#FFD84D',
        opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1, 2], outputRange: [1.5, 1, 1] }) }],
      }}
    />
  );
}

function Corner({ style }: { style: object }) {
  return <View style={[{ position: 'absolute', width: 22, height: 22, borderColor: color.red }, style]} />;
}

function Take({ take, rate, muted, progress }: { take: { media: Media }; rate: number; muted: boolean; progress: SharedValue<number> }) {
  return take.media.type === 'video' ? <Playback uri={take.media.uri} rate={rate} muted={muted} /> : <MediaView media={take.media} progress={progress} />;
}

function Playback({ uri, rate, muted }: { uri: string; rate: number; muted: boolean }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });
  useEffect(() => {
    player.playbackRate = rate;
    player.muted = muted;
  }, [player, rate, muted]);
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />;
}

/** Always dark: this screen sits on footage. */
export default function Camera() {
  return (
    <Dark>
      <CameraScreen />
    </Dark>
  );
}
