import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useExtras } from '@/lib/extras';
import { darkColors, lightColors, type Palette } from './tokens';

/** null = follow the app setting; 'dark' forces dark (video screens, footage). */
const Scope = createContext<'dark' | 'light' | null>(null);

/** The scheme the app is using: System follows the phone. */
export function useScheme(): 'dark' | 'light' {
  const sys = useColorScheme();
  const pref = useExtras().settings.theme;
  return pref === 'system' ? (sys === 'light' ? 'light' : 'dark') : pref;
}

export function useColors(): Palette {
  const forced = useContext(Scope);
  const app = useScheme();
  return (forced ?? app) === 'light' ? lightColors : darkColors;
}

/** Everything inside stays dark (Watch, Camera, cards over footage). */
export function Dark({ children }: { children: ReactNode }) {
  return <Scope.Provider value="dark">{children}</Scope.Provider>;
}
