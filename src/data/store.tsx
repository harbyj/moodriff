import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';

import { createMockRepository } from './mockRepository';
import type { MoodRiffRepository } from './repository';
import type { Chain, Link } from './types';

const RepoContext = createContext<MoodRiffRepository | null>(null);

export function MoodRiffProvider({ children, repo }: { children: ReactNode; repo?: MoodRiffRepository }) {
  const value = repo ?? defaultRepo;
  return <RepoContext.Provider value={value}>{children}</RepoContext.Provider>;
}
const defaultRepo = createMockRepository();

export function useRepo() {
  const r = useContext(RepoContext);
  if (!r) throw new Error('MoodRiffProvider missing');
  return r;
}

export function useSnapshot() {
  const r = useRepo();
  return useSyncExternalStore(r.subscribe, r.getSnapshot, r.getSnapshot);
}

export function useChain(id: string | undefined) {
  const s = useSnapshot();
  return s.chains.find((c) => c.id === id);
}

// ---- Chain helpers (pure) ----

export const linkById = (c: Chain, id: string) => c.links.find((l) => l.id === id);
export const childrenOf = (c: Chain, id: string | null) =>
  c.links.filter((l) => l.parentId === id).sort((a, b) => a.createdAt - b.createdAt);

/**
 * The path to play. Defaults to The Cut. If `via` names a link off The Cut, the
 * path is The Cut up to that link's parent, then that take, then the earliest
 * child of each link after it.
 */
export function pathOf(c: Chain, via?: string): Link[] {
  if (!via || c.cut.includes(via)) return c.cut.map((id) => linkById(c, id)!).filter(Boolean);
  const out: Link[] = [];
  let cur = linkById(c, via);
  const tail: Link[] = [];
  while (cur) {
    tail.push(cur);
    cur = childrenOf(c, cur.id)[0];
  }
  let up = linkById(c, via)?.parentId ?? null;
  while (up) {
    const l = linkById(c, up);
    if (!l) break;
    out.unshift(l);
    up = l.parentId;
  }
  return [...out, ...tail];
}

/** Takes that branch off the given path: [index on path after which it forks, link]. */
export function forksOf(c: Chain, path: Link[]) {
  const onPath = new Set(path.map((l) => l.id));
  const out: { afterIndex: number; take: Link; length: number }[] = [];
  path.forEach((l, i) => {
    childrenOf(c, l.id)
      .filter((k) => !onPath.has(k.id))
      .forEach((take) => out.push({ afterIndex: i, take, length: pathOf(c, take.id).length - i - 1 /* links from the take onwards */ }));
  });
  return out;
}

export const isFinished = (c: Chain, path: Link[]) => path.length >= c.length;
export const pad2 = (n: number) => String(n).padStart(2, '0');
export const timecode = (s: number) => {
  const m = Math.floor(s / 60);
  return `${pad2(m)}:${pad2(Math.floor(s % 60))}`;
};
