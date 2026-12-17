import { useSyncExternalStore } from 'react';

/** View state that is not product data: which take you are watching, what you follow. */
type UI = {
  via: Record<string, string | undefined>;
  following: Record<string, boolean>;
  lastPassed?: { chainId: string; to: string; at: number };
  toast?: { text: string; id: number };
  /** Chains you said you are not interested in. */
  hidden: Record<string, boolean>;
  /** Sound off for recorded clips. */
  muted: boolean;
  /** Ask Watch to jump to a link (from a comment's chip). */
  jump?: { chainId: string; linkId: string; n: number };
  /** Ask Watch to scroll to a chain (from Discover, profiles). */
  focus?: { chainId: string; n: number };
  /** A sheet over Watch (comments) that should keep the video playing. */
  overlay?: boolean;
};

let ui: UI = { via: {}, following: { 'red-cup': false }, hidden: {}, muted: false };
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
  hide(chainId: string, on = true) {
    ui = { ...ui, hidden: { ...ui.hidden, [chainId]: on } };
    emit();
  },
  setMuted(muted: boolean) {
    ui = { ...ui, muted };
    emit();
  },
  setOverlay(on: boolean) {
    ui = { ...ui, overlay: on };
    emit();
  },
  focusChain(chainId: string) {
    ui = { ...ui, focus: { chainId, n: (ui.focus?.n ?? 0) + 1 } };
    emit();
  },
  jumpTo(chainId: string, linkId: string) {
    ui = { ...ui, jump: { chainId, linkId, n: (ui.jump?.n ?? 0) + 1 } };
    emit();
  },
  setPassed(chainId: string, to: string) {
    ui = { ...ui, lastPassed: { chainId, to, at: Date.now() } };
    emit();
  },
};

export const useUI = () => useSyncExternalStore(uiStore.sub, uiStore.get, uiStore.get);

let toastId = 0;
export function toast(text: string) {
  ui = { ...ui, toast: { text, id: ++toastId } };
  emit();
  const id = toastId;
  setTimeout(() => {
    if (ui.toast?.id === id) {
      ui = { ...ui, toast: undefined };
      emit();
    }
  }, 2200);
}
