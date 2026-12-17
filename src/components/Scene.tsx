import { memo, useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle, useDerivedValue, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { SceneSpec } from '@/data/types';
import { Grain } from './Grain';

/**
 * Stand-in footage. Each link is a small set built from its city's light,
 * with the red cup entering on the left and leaving on the right, so the
 * hand-off between links reads even before real clips exist.
 *
 * `progress` runs 0 → 1 across the clip. Pass a number for a still frame.
 */
const VW = 100;
const VH = 178;
const SURFACE_Y = 124; // where the cup rests, in viewBox units

export const Scene = memo(function Scene({
  spec,
  progress,
  still,
  grain = 0.16,
}: {
  spec: SceneSpec;
  progress?: SharedValue<number>;
  still?: number;
  grain?: number;
}) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [box, setBox] = useState({ w: 0, h: 0 });
  const fallback = useSharedValue(still ?? 0.5);
  const p = progress ?? fallback;

  // Scale of the viewBox when drawn with "slice" (cover).
  const scale = box.w && box.h ? Math.max(box.w / VW, box.h / VH) : 1;
  const offX = (box.w - VW * scale) / 2;
  const offY = (box.h - VH * scale) / 2;
  const cupW = 15 * scale;
  const cupH = 17 * scale;
  const restY = offY + SURFACE_Y * scale - cupH;

  const cup = useDerivedValue(() => {
    const t = Math.min(1, Math.max(0, p.value));
    const w = box.w;
    let x = 0;
    let lift = 0;
    let rot = 0;
    const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
    const easeIn = (k: number) => k * k * k;
    const center = w * 0.46 - cupW / 2;
    if (t < 0.3) {
      const k = easeOut(t / 0.3);
      x = -cupW * 1.6 + (center + cupW * 1.6) * k;
      lift = Math.sin((t / 0.3) * Math.PI) * cupH * 0.9;
      rot = (1 - k) * -18;
    } else if (t < 0.7 || spec.exit === 'rest') {
      const k = (t - 0.3) / 0.4;
      x = center + Math.sin(k * Math.PI) * w * 0.05;
      lift = Math.abs(Math.sin(k * Math.PI * 2)) * cupH * 0.08;
      rot = Math.sin(k * Math.PI * 2) * 3;
    } else {
      const k = easeIn((t - 0.7) / 0.3);
      x = center + Math.sin(Math.PI) * 0 + (w + cupW * 1.6 - center) * k;
      lift = Math.sin(((t - 0.7) / 0.3) * Math.PI) * cupH * 0.9;
      rot = k * 22;
    }
    return { x, lift, rot };
  });

  const cupStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: cup.value.x },
      { translateY: restY - cup.value.lift },
      { rotate: `${cup.value.rot}deg` },
    ],
  }));
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 0.55 - Math.min(0.45, cup.value.lift / (cupH * 2)),
    transform: [{ translateX: cup.value.x - cupW * 0.1 }, { translateY: restY + cupH - cupH * 0.12 }, { scaleX: 1 - cup.value.lift / (cupH * 4) }],
  }));
  // Handheld drift: a tiny, slow sway of the whole frame.
  const camStyle = useAnimatedStyle(() => {
    const t = p.value;
    return {
      transform: [
        { translateX: Math.sin(t * 5.1) * 2.2 },
        { translateY: Math.cos(t * 3.7) * 1.6 },
        { scale: 1.04 + t * 0.03 },
      ],
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Animated.View style={[StyleSheet.absoluteFill, camStyle]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice">
          <Backdrop spec={spec} u={u} />
        </Svg>
        {box.w > 0 ? (
          <>
            <Animated.View style={[styles.abs, { width: cupW * 1.2, height: cupH * 0.24 }, shadowStyle]}>
              <Svg width="100%" height="100%" viewBox="0 0 20 4">
                <Ellipse cx={10} cy={2} rx={10} ry={2} fill="#000" opacity={0.7} />
              </Svg>
            </Animated.View>
            <Animated.View style={[styles.abs, { width: cupW, height: cupH }, cupStyle]}>
              <Cup light={spec.light} u={u} />
            </Animated.View>
          </>
        ) : null}
      </Animated.View>
      {/* Vignette */}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
        <Defs>
          <RadialGradient id={`vig${u}`} cx="50%" cy="45%" r="75%">
            <Stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#vig${u})`} />
      </Svg>
      {grain > 0 ? <Grain opacity={grain} /> : null}
    </View>
  );
});

function Cup({ light, u }: { light: string; u: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 30 34">
      <Defs>
        <LinearGradient id={`cup${u}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8E0F24" />
          <Stop offset="0.35" stopColor="#E3223F" />
          <Stop offset="0.55" stopColor="#F2465F" />
          <Stop offset="1" stopColor="#7A0C1F" />
        </LinearGradient>
      </Defs>
      <Path d="M2 4 L28 4 L24.5 32 Q15 34.5 5.5 32 Z" fill={`url(#cup${u})`} />
      <Ellipse cx={15} cy={4} rx={13} ry={2.6} fill="#5E0A18" />
      <Ellipse cx={15} cy={4} rx={13} ry={2.6} fill="none" stroke="#FF8A9C" strokeWidth={0.9} />
      <Path d="M3.6 9 L26.4 9" stroke="#B5172F" strokeWidth={0.8} />
      <Path d="M10 7 L11.5 30" stroke={light} strokeOpacity={0.45} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Static set for each kind of scene. Drawn in a 100 × 178 viewBox. */
const Backdrop = memo(function Backdrop({ spec, u }: { spec: SceneSpec; u: string }) {
  const { sky, light, surface, kind } = spec;
  return (
    <G>
      <Defs>
        <LinearGradient id={`sky${u}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={sky[0]} />
          <Stop offset="1" stopColor={sky[1]} />
        </LinearGradient>
        <RadialGradient id={`glow${u}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={light} stopOpacity={0.75} />
          <Stop offset="1" stopColor={light} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`surf${u}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={light} stopOpacity={0.22} />
          <Stop offset="0.06" stopColor={surface} />
          <Stop offset="1" stopColor="#0B0A0D" />
        </LinearGradient>
      </Defs>
      <Rect width={VW} height={VH} fill={`url(#sky${u})`} />
      {kind === 'window' && (
        <G>
          <Rect x={14} y={18} width={72} height={92} rx={2} fill={light} opacity={0.5} />
          <Circle cx={62} cy={46} r={44} fill={`url(#glow${u})`} />
          <Rect x={14} y={18} width={72} height={92} rx={2} fill="none" stroke={surface} strokeWidth={3} />
          <Line x1={50} y1={18} x2={50} y2={110} stroke={surface} strokeWidth={2.4} />
          <Line x1={14} y1={64} x2={86} y2={64} stroke={surface} strokeWidth={2.4} />
          <Path d="M20 110 L44 18 L56 18 L32 110 Z" fill={light} opacity={0.08} />
        </G>
      )}
      {kind === 'kitchen' && (
        <G>
          {Array.from({ length: 7 }).map((_, i) => (
            <Line key={`h${i}`} x1={0} y1={40 + i * 11} x2={VW} y2={40 + i * 11} stroke={light} strokeOpacity={0.07} strokeWidth={0.5} />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <Line key={`v${i}`} x1={i * 12 + (i % 2) * 3} y1={40} x2={i * 12 + (i % 2) * 3} y2={SURFACE_Y} stroke={light} strokeOpacity={0.06} strokeWidth={0.5} />
          ))}
          <Circle cx={70} cy={22} r={34} fill={`url(#glow${u})`} />
          <Line x1={70} y1={0} x2={70} y2={14} stroke="#000" strokeOpacity={0.5} strokeWidth={0.6} />
          <Path d="M64 14 L76 14 L73 20 L67 20 Z" fill={light} />
          <Rect x={6} y={78} width={16} height={46} rx={1.5} fill={surface} opacity={0.8} />
        </G>
      )}
      {kind === 'rooftop' && (
        <G>
          <Circle cx={30} cy={30} r={40} fill={`url(#glow${u})`} />
          {[
            [0, 84, 14], [12, 74, 10], [21, 92, 12], [32, 60, 8], [39, 80, 16], [54, 70, 9],
            [62, 88, 14], [75, 64, 7], [81, 78, 12], [92, 86, 10],
          ].map(([x, y, w], i) => (
            <Rect key={i} x={x} y={y} width={w} height={SURFACE_Y - y} fill={sky[1]} opacity={0.75 + (i % 3) * 0.08} />
          ))}
          <Rect x={33} y={52} width={2} height={10} fill={sky[1]} />
          {Array.from({ length: 14 }).map((_, i) => (
            <Rect key={`w${i}`} x={3 + ((i * 7) % 94)} y={90 + ((i * 5) % 26)} width={1.6} height={2} fill={light} opacity={0.35} />
          ))}
        </G>
      )}
      {kind === 'balcony' && (
        <G>
          <Circle cx={74} cy={34} r={46} fill={`url(#glow${u})`} />
          <Circle cx={14} cy={96} r={14} fill={surface} opacity={0.9} />
          <Circle cx={26} cy={88} r={11} fill={surface} opacity={0.75} />
          <Circle cx={88} cy={92} r={13} fill={surface} opacity={0.85} />
        </G>
      )}
      {kind === 'street' && (
        <G>
          <Circle cx={50} cy={70} r={50} fill={`url(#glow${u})`} />
          <Rect x={0} y={30} width={22} height={100} fill={sky[1]} opacity={0.85} />
          <Rect x={80} y={44} width={20} height={86} fill={sky[1]} opacity={0.8} />
          {Array.from({ length: 6 }).map((_, i) => (
            <Rect key={i} x={i % 2 ? 6 : 84} y={40 + i * 12} width={5} height={6} fill={light} opacity={0.3} />
          ))}
        </G>
      )}
      {kind === 'table' && (
        <G>
          <Circle cx={50} cy={40} r={52} fill={`url(#glow${u})`} />
          <Path d="M44 0 L44 22 M56 0 L56 22" stroke="#000" strokeOpacity={0.4} strokeWidth={0.5} />
          <Path d="M38 22 L62 22 L58 30 L42 30 Z" fill={light} opacity={0.9} />
        </G>
      )}
      {kind === 'neon' && (
        <G>
          <Circle cx={50} cy={52} r={60} fill={`url(#glow${u})`} opacity={0.6} />
          {[0, 1, 2].map((i) => (
            <Rect key={i} x={22 - i * 1.5} y={34 - i * 1.5} width={56 + i * 3} height={30 + i * 3} rx={15 + i} fill="none" stroke={light} strokeOpacity={i === 0 ? 0.95 : 0.25 - i * 0.07} strokeWidth={i === 0 ? 1.4 : 3 + i * 2} />
          ))}
          <Path d="M34 49 Q42 41 50 49 T66 49" stroke={light} strokeWidth={1.4} fill="none" />
        </G>
      )}
      {kind === 'park' && (
        <G>
          <Circle cx={70} cy={30} r={40} fill={`url(#glow${u})`} />
          {[[12, 96, 16], [30, 100, 12], [62, 94, 18], [86, 102, 13]].map(([x, y, r], i) => (
            <Circle key={i} cx={x} cy={y} r={r} fill={surface} opacity={0.85} />
          ))}
        </G>
      )}
      {/* Surface the cup travels along */}
      <Rect x={0} y={SURFACE_Y} width={VW} height={VH - SURFACE_Y} fill={`url(#surf${u})`} />
      {kind === 'balcony' && (
        <G>
          <Rect x={0} y={SURFACE_Y - 1.4} width={VW} height={1.4} fill={light} opacity={0.4} />
          {Array.from({ length: 12 }).map((_, i) => (
            <Rect key={i} x={i * 9 + 2} y={SURFACE_Y} width={1.2} height={40} fill="#000" opacity={0.35} />
          ))}
        </G>
      )}
      {kind === 'street' && (
        <G>
          <Path d={`M40 ${SURFACE_Y} L60 ${SURFACE_Y} L100 ${VH} L0 ${VH} Z`} fill="#000" opacity={0.25} />
          <Path d={`M50 ${SURFACE_Y + 6} L50 ${SURFACE_Y + 14} M50 ${SURFACE_Y + 22} L50 ${SURFACE_Y + 36}`} stroke={light} strokeOpacity={0.5} strokeWidth={1.2} />
        </G>
      )}
      {kind === 'neon' && (
        <Rect x={22} y={SURFACE_Y + 8} width={56} height={14} rx={7} fill={light} opacity={0.08} />
      )}
      {kind === 'table' && <Ellipse cx={74} cy={SURFACE_Y + 14} rx={14} ry={4} fill={light} opacity={0.12} />}
    </G>
  );
});

const styles = StyleSheet.create({ abs: { position: 'absolute', left: 0, top: 0 } });
