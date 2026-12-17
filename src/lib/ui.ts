import { useSyncExternalStore } from 'react';

/** View state that is not product data: which take you are watching, what you follow. */
type UI = { via: Record<string, string | undefined>; following: Record<string, boolean>; lastPassed?: { chainId: string; to: string; at: number } };

let ui: UI = { via: {}, following: { 'red-cup': false } };
const ls = new Set<() => void>();
const emit = () => ls.forEach((l) => l());

export const uiStore = {
  get: () => ui,
  sub: (l: () => void) => {
    ls.add(l);
    return () => ls.delete(l);
  },
  setVia(chainId: string, via?: string) {
    ui = { ...ui, via: { ...ui.via, [chainId]: via } };
    emit();
  },
  toggleFollow(chainId: string) {
    ui = { ...ui, following: { ...ui.following, [chainId]: !ui.following[chainId] } };
    emit();
  },
  setPassed(chainId: string, to: string) {
    ui = { ...ui, lastPassed: { chainId, to, at: Date.now() } };
    emit();
  },
};

export const useUI = () => useSyncExternalStore(uiStore.sub, uiStore.get, uiStore.get);
