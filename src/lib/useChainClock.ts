import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cancelAnimation, Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Link } from '@/data/types';

/**
 * Drives playback of a path of links on one clock (seconds from the start of
 * the chain). The timeline playhead and each clip's animation read the same
 * clock, so they never drift apart.
 */
export function useChainClock(path: Link[], opts: { active: boolean; startIndex?: number; onEnd?: () => void }) {
  const starts = useMemo(() => {
    let t = 0;
    return path.map((l) => {
      const s = t;
      t += l.duration;
      return s;
    });
  }, [path]);
  const total = path.reduce((a, l) => a + l.duration, 0);
  const clock = useSharedValue(starts[opts.startIndex ?? 0] ?? 0);
  const [index, setIndexState] = useState(opts.startIndex ?? 0);
  const [playing, setPlaying] = useState(true);
  const onEnd = useRef(opts.onEnd);
  onEnd.current = opts.onEnd;

  const i = Math.min(index, Math.max(0, path.length - 1));
  const cur = path[i];

  const advance = useCallback(() => {
    setIndexState((k) => {
      if (k + 1 < path.length) return k + 1;
      onEnd.current?.();
      return k;
    });
  }, [path.length]);

  // Run the clock for the current clip.
  useEffect(() => {
    if (!cur) return;
    const start = starts[i];
    const end = start + cur.duration;
    if (clock.value < start || clock.value >= end) clock.value = start;
    if (!opts.active || !playing) {
      cancelAnimation(clock);
      return;
    }
    const remaining = Math.max(0.01, end - clock.value);
    clock.value = withTiming(end, { duration: remaining * 1000, easing: Easing.linear }, (done) => {
      if (done) scheduleOnRN(advance);
    });
    return () => cancelAnimation(clock);
  }, [i, cur, playing, opts.active, starts, advance, clock]);

  const seek = useCallback(
    (k: number) => {
      const target = Math.max(0, Math.min(path.length - 1, k));
      cancelAnimation(clock);
      clock.value = starts[target] ?? 0;
      setIndexState(target);
      setPlaying(true);
    },
    [clock, path.length, starts],
  );

  const restart = useCallback(() => seek(0), [seek]);

  const local = useDerivedValue(() => {
    if (!cur) return 0;
    return (clock.value - starts[i]) / cur.duration;
  });

  return { clock, local, index: i, current: cur, starts, total, playing, setPlaying, seek, restart };
}
