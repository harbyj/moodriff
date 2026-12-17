import { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Easing } from 'react-native';

import { extras } from './extras';

/**
 * One place for motion: the shared curves and whether to calm things down.
 * Reduce motion is on when the phone asks for it OR the in-app setting is on.
 * Everything here runs on React Native's Animated or plain Reanimated values,
 * never on Reanimated layout animations (those crashed in Expo Go).
 */
let system = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => {
    system = !!v;
    extras.setting('reduceMotion', extras.get().settings.reduceMotion); // nudge listeners
  })
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => {
  system = !!v;
  extras.setting('reduceMotion', extras.get().settings.reduceMotion);
});

export const reduced = () => system || extras.get().settings.reduceMotion;
export const useReducedMotion = () => useSyncExternalStore(extras.sub, reduced, reduced);

export const curve = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
};
export const springy = { damping: 18, stiffness: 190, mass: 1 };
export const snappy = { damping: 22, stiffness: 320, mass: 0.8 };

/** Small helper so effects can skip work when motion is reduced. */
export function useMotionEffect(fn: () => void | (() => void), deps: unknown[]) {
  const r = useReducedMotion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => (r ? undefined : fn()), [r, ...deps]);
}
