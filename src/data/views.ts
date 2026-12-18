import { PEOPLE } from './mock';
import type { Snapshot } from './repository';
import type { Chain, Link } from './types';

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
};

/** Seeded views for the demo (scaled by the author's reach) plus real ones this session. */
export function viewsOf(snap: Snapshot, link: Link) {
  const reach = PEOPLE[link.author]?.followers ?? 200;
  const base = link.author === 'you' ? 140 + Math.round(hash(link.id) * 900) : Math.round(reach * (0.6 + hash(link.id) * 2.4));
  return base + (snap.views[link.id] ?? 0);
}

export function chainViews(snap: Snapshot, chain: Chain) {
  return chain.links.reduce((n, l) => n + viewsOf(snap, l), 0);
}

/** Demo insight numbers for one link, derived from its views. */
export function insightsOf(snap: Snapshot, chain: Chain, link: Link) {
  const v = viewsOf(snap, link);
  const h = hash(`${link.id}x`);
  return {
    views: v,
    riffs: Math.round(v * (0.08 + h * 0.06)),
    saves: Math.round(v * (0.012 + h * 0.01)),
    shares: Math.round(v * (0.006 + h * 0.008)),
    catches: chain.links.filter((l) => l.parentId === link.id).length,
    watched: Math.round(62 + h * 30),
    hours: Array.from({ length: 12 }, (_, i) => Math.round(v * (0.02 + hash(`${link.id}${i}`) * 0.12) * (i < 3 ? 1.8 - i * 0.3 : 1))),
    cities: ['Seoul', 'London', 'Doha', 'Mexico City', 'São Paulo']
      .map((c, i) => ({ city: c, share: Math.round((0.34 - i * 0.06 + hash(`${link.id}${c}`) * 0.05) * 100) }))
      .sort((a, b) => b.share - a.share),
  };
}

export const compactNum = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 10_000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));
