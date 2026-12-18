import { useSyncExternalStore } from 'react';

import type { Vibe } from '@/data/types';

/**
 * Prototype state for everything around the chains: settings, your profile
 * space, drafts and the experimental formats (Circles, Riff Now, Capsules,
 * Elsewhere, Same Moment, Experiments). In-memory, like the mock repository;
 * a backend replaces it later.
 */

const H = 3600_000;
const M = 60_000;
const now = Date.now();
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export type Settings = {
  theme: 'system' | 'light' | 'dark';
  notify: { catches: boolean; passes: boolean; comments: boolean; follows: boolean; daily: boolean; circles: boolean; capsules: boolean };
  quietHours: boolean;
  privateAccount: boolean;
  whoCanPass: 'everyone' | 'following' | 'nobody';
  whoCanComment: 'everyone' | 'following' | 'nobody';
  defaultRemix: 'anyone' | 'followers' | 'nobody';
  showCity: boolean;
  showLocalTime: boolean;
  captions: boolean;
  autoplay: boolean;
  dataSaver: boolean;
  reduceMotion: boolean;
  haptics: boolean;
};

export type Draft = { id: string; chainId: string; parentId: string; uri?: string; caption: string; at: number; seconds: number };
export type GuestNote = { id: string; author: string; text: string; at: number };
export type CircleMsg = { id: string; author: string; text: string; at: number };
export type Circle = {
  id: string;
  name: string;
  about: string;
  members: string[];
  createdAt: number;
  expiresAt: number;
  messages: CircleMsg[];
  /** Link ids kept in the memory album. */
  album: string[];
  activity: { title: string; done: string[] };
};
export type Capsule = { id: string; title: string; from: string; to: string[]; note: string; linkIds: string[]; madeAt: number; opensAt: number; opened: boolean };
export type Experiment = { id: string; title: string; rule: string; goal: number; words: { author: string; word: string }[] };
export type Elsewhere = { prompt: string; partner: string; partnerTone: string; mineUri?: string; mineDone: boolean; revealAt: number; revealed: boolean };
export type Moment = { at: number; title: string; joined: boolean; captured: boolean; cities: string[] };
export type NowState = { on: boolean; until: number; vibe: Vibe; matched?: string };

type Extras = {
  saved: Record<string, boolean>;
  vibe: Vibe | null;
  settings: Settings;
  blocked: string[];
  profile: { name: string; bio: string; status: string; pronouns: string; site: string; pinned?: string; cover: string; photo?: string; coverPhoto?: string };
  /** Your verification request: none, in review, or approved (demo). */
  verify: 'none' | 'review' | 'verified';
  /** Reactions you left on chat messages, by message id. */
  reactions: Record<string, string>;
  /** Things you reported (demo; a real backend queues them for review). */
  reports: { kind: string; id: string; reason: string; at: number }[];
  guestbook: Record<string, GuestNote[]>;
  drafts: Draft[];
  circles: Circle[];
  capsules: Capsule[];
  experiments: Experiment[];
  elsewhere: Elsewhere;
  moment: Moment;
  now: NowState;
  recent: string[];
};

let s: Extras = {
  saved: { 'red-cup': true },
  vibe: null,
  settings: {
    theme: 'system',
    notify: { catches: true, passes: true, comments: true, follows: true, daily: true, circles: true, capsules: true },
    quietHours: true,
    privateAccount: false,
    whoCanPass: 'everyone',
    whoCanComment: 'everyone',
    defaultRemix: 'anyone',
    showCity: true,
    showLocalTime: true,
    captions: true,
    autoplay: true,
    dataSaver: false,
    reduceMotion: false,
    haptics: true,
  },
  blocked: [],
  profile: { name: 'You', bio: 'Lisbon. Here for the chains.', status: 'Up early, catching everything', pronouns: '', site: '', pinned: 'mine', cover: 'red-cup' },
  verify: 'none',
  reactions: { m4: '😂', y1: '❤️' },
  reports: [],
  guestbook: {
    you: [
      { id: 'g1', author: 'yuna', text: 'Your kitchen light is unreal. Pass me the next one.', at: now - 5 * H },
      { id: 'g2', author: 'mateo', text: 'Best catch of the red cup so far.', at: now - 26 * H },
    ],
    noor: [{ id: 'g3', author: 'sam', text: 'Started the best chain on here. Respect.', at: now - 8 * H }],
    yuna: [{ id: 'g4', author: 'priya', text: 'Seoul windows forever.', at: now - 3 * H }],
  },
  drafts: [{ id: 'd1', chainId: 'words', parentId: 'wd-lucas', caption: 'saudade: missing something you still have', at: now - 40 * M, seconds: 3.4 }],
  circles: [
    {
      id: 'cir-night',
      name: 'Night owls',
      about: 'Six people, three time zones, awake when everyone else is not.',
      members: ['you', 'yuna', 'kenji', 'sofia', 'jonas', 'amara'],
      createdAt: now - 4 * 24 * H,
      expiresAt: now + 3 * 24 * H,
      messages: [
        { id: 'cm1', author: 'kenji', text: 'Osaka is raining again. Chain idea: only reflections.', at: now - 3 * H },
        { id: 'cm2', author: 'sofia', text: 'In. 2am Buenos Aires reflections coming up', at: now - 2 * H },
        { id: 'cm3', author: 'yuna', text: 'Tonight’s activity is live, one shot of your window each', at: now - 50 * M },
      ],
      album: ['red-cup-later-yuna', 'rc-sam', 'rc-jonas'],
      activity: { title: 'One shot of your window at night', done: ['yuna', 'kenji'] },
    },
    {
      id: 'cir-food',
      name: 'Breakfast club',
      about: 'What everyone eats first. Ends Sunday.',
      members: ['you', 'priya', 'mateo', 'lucas'],
      createdAt: now - 2 * 24 * H,
      expiresAt: now + 30 * H,
      messages: [{ id: 'cm4', author: 'priya', text: 'Chai count today: 3', at: now - 5 * H }],
      album: ['rc-mateo', 'rc-noor'],
      activity: { title: 'Your first bite, filmed close', done: ['priya', 'mateo', 'lucas'] },
    },
  ],
  capsules: [
    { id: 'cap1', title: 'The red cup, one year on', from: 'you', to: ['noor', 'mateo', 'sam'], note: 'Open this when the cup turns one. Where are we all now?', linkIds: ['rc-noor', 'rc-mateo', 'rc-sam'], madeAt: now - 20 * H, opensAt: now + 365 * 24 * H, opened: false },
    { id: 'cap2', title: 'Night owls, sealed', from: 'yuna', to: ['you', 'kenji'], note: 'Promised we would watch this together. Hi from last week.', linkIds: ['red-cup-later-yuna', 'rc-jonas'], madeAt: now - 7 * 24 * H, opensAt: now + 12_000, opened: false },
  ],
  experiments: [
    {
      id: 'ex-story',
      title: 'One story, one word each',
      rule: 'Add exactly one word. No two words in a row from the same person.',
      goal: 100,
      words: 'Once a red cup crossed the sea and every city it touched began to'.split(' ').map((w, i) => ({ word: w, author: ['noor', 'mateo', 'sam', 'ada', 'yuna', 'priya', 'lucas', 'elif', 'kenji', 'sofia', 'jonas', 'amara', 'noor', 'mateo', 'sam'][i % 15] })),
    },
    { id: 'ex-1000', title: '1,000 doors opened', rule: 'Film a door opening. Any door. We stitch them into one film at 1,000.', goal: 1000, words: Array.from({ length: 642 }, (_, i) => ({ author: 'x', word: String(i) })) },
  ],
  elsewhere: { prompt: 'What is on your windowsill right now?', partner: 'kenji', partnerTone: '#3B4752', mineDone: false, revealAt: 0, revealed: false },
  moment: { at: now + 4 * M + 30_000, title: 'Look up. Film the sky for 3 seconds.', joined: false, captured: false, cities: ['Seoul', 'Osaka', 'Mumbai', 'Doha', 'Istanbul', 'Nairobi', 'Lagos', 'Berlin', 'London', 'São Paulo', 'Buenos Aires', 'Mexico City'] },
  now: { on: false, until: 0, vibe: 'create' },
  recent: ['red cup', 'Seoul', 'yuna'],
};

const ls = new Set<() => void>();
const set = (next: Partial<Extras>) => {
  s = { ...s, ...next };
  ls.forEach((l) => l());
};

export const extras = {
  get: () => s,
  sub: (l: () => void) => {
    ls.add(l);
    return () => ls.delete(l);
  },
  toggleSave(chainId: string) {
    set({ saved: { ...s.saved, [chainId]: !s.saved[chainId] } });
    return !!s.saved[chainId];
  },
  setVibe(v: Vibe | null) {
    set({ vibe: v });
  },
  setting<K extends keyof Settings>(k: K, v: Settings[K]) {
    set({ settings: { ...s.settings, [k]: v } });
  },
  notify(k: keyof Settings['notify'], v: boolean) {
    set({ settings: { ...s.settings, notify: { ...s.settings.notify, [k]: v } } });
  },
  block(id: string, on = true) {
    set({ blocked: on ? [...new Set([...s.blocked, id])] : s.blocked.filter((b) => b !== id) });
  },
  editProfile(p: Partial<Extras['profile']>) {
    set({ profile: { ...s.profile, ...p } });
  },
  /** Demo: a request goes into review, then is approved a few seconds later. */
  requestVerify() {
    if (s.verify !== 'none') return;
    set({ verify: 'review' });
    setTimeout(() => set({ verify: 'verified' }), 6000);
  },
  dropVerify() {
    set({ verify: 'none' });
  },
  report(kind: string, id: string, reason: string) {
    set({ reports: [{ kind, id, reason, at: Date.now() }, ...s.reports] });
  },
  react(messageId: string, emoji: string | null) {
    const next = { ...s.reactions };
    if (emoji && next[messageId] !== emoji) next[messageId] = emoji;
    else delete next[messageId];
    set({ reactions: next });
  },
  sign(personId: string, text: string) {
    const note = { id: uid('g'), author: 'you', text, at: Date.now() };
    set({ guestbook: { ...s.guestbook, [personId]: [note, ...(s.guestbook[personId] ?? [])] } });
  },
  saveDraft(d: Omit<Draft, 'id' | 'at'>) {
    set({ drafts: [{ ...d, id: uid('d'), at: Date.now() }, ...s.drafts] });
  },
  dropDraft(id: string) {
    set({ drafts: s.drafts.filter((d) => d.id !== id) });
  },
  circleSay(id: string, text: string) {
    set({ circles: s.circles.map((c) => (c.id === id ? { ...c, messages: [...c.messages, { id: uid('cm'), author: 'you', text, at: Date.now() }] } : c)) });
    const c = s.circles.find((x) => x.id === id);
    const who = c?.members.find((m) => m !== 'you');
    if (who)
      setTimeout(() => {
        set({ circles: s.circles.map((x) => (x.id === id ? { ...x, messages: [...x.messages, { id: uid('cm'), author: who, text: REPLY[Math.floor(Math.random() * REPLY.length)], at: Date.now() }] } : x)) });
      }, 2400);
  },
  circleDone(id: string) {
    set({ circles: s.circles.map((c) => (c.id === id && !c.activity.done.includes('you') ? { ...c, activity: { ...c.activity, done: [...c.activity.done, 'you'] }, album: ['you-standin', ...c.album] } : c)) });
  },
  newCircle(name: string, members: string[], days: number) {
    const c: Circle = {
      id: uid('cir'),
      name,
      about: `${members.length + 1} people. Ends in ${days} days, then it becomes a memory.`,
      members: ['you', ...members],
      createdAt: Date.now(),
      expiresAt: Date.now() + days * 24 * H,
      messages: [],
      album: [],
      activity: { title: 'Say hi with a 3 second clip', done: [] },
    };
    set({ circles: [c, ...s.circles] });
    return c.id;
  },
  extendCircle(id: string) {
    set({ circles: s.circles.map((c) => (c.id === id ? { ...c, expiresAt: c.expiresAt + 2 * 24 * H } : c)) });
  },
  seal(c: Omit<Capsule, 'id' | 'madeAt' | 'opened' | 'from'>) {
    set({ capsules: [{ ...c, id: uid('cap'), from: 'you', madeAt: Date.now(), opened: false }, ...s.capsules] });
  },
  openCapsule(id: string) {
    set({ capsules: s.capsules.map((c) => (c.id === id ? { ...c, opened: true } : c)) });
  },
  addWord(id: string, word: string) {
    set({ experiments: s.experiments.map((e) => (e.id === id ? { ...e, words: [...e.words, { author: 'you', word }] } : e)) });
    const others = ['yuna', 'kenji', 'sofia', 'priya', 'elif'];
    const next = ['glow', 'sing', 'slowly', 'and', 'nobody', 'knew', 'why', 'until'];
    setTimeout(() => {
      set({ experiments: s.experiments.map((e) => (e.id === id ? { ...e, words: [...e.words, { author: others[e.words.length % others.length], word: next[e.words.length % next.length] }] } : e)) });
    }, 2200);
  },
  elsewhereRecord(uri?: string) {
    set({ elsewhere: { ...s.elsewhere, mineUri: uri, mineDone: true, revealAt: Date.now() + 6000 } });
  },
  elsewhereReveal() {
    set({ elsewhere: { ...s.elsewhere, revealed: true } });
  },
  elsewhereNext() {
    const partners = ['sofia', 'ada', 'elif', 'lucas'];
    const p = partners[Math.floor(Math.random() * partners.length)];
    set({ elsewhere: { prompt: 'What does your street sound like right now?', partner: p, partnerTone: '#4A3A30', mineDone: false, revealAt: 0, revealed: false } });
  },
  joinMoment() {
    set({ moment: { ...s.moment, joined: true } });
  },
  skipMoment() {
    set({ moment: { ...s.moment, at: Date.now() + 8000 } });
  },
  captureMoment() {
    set({ moment: { ...s.moment, captured: true } });
  },
  goNow(vibe: Vibe, minutes: number) {
    set({ now: { on: true, vibe, until: Date.now() + minutes * M, matched: undefined } });
    setTimeout(() => {
      if (s.now.on) set({ now: { ...s.now, matched: 'sofia' } });
    }, 3500);
  },
  stopNow() {
    set({ now: { ...s.now, on: false, matched: undefined } });
  },
  search(q: string) {
    const t = q.trim();
    if (t) set({ recent: [t, ...s.recent.filter((r) => r !== t)].slice(0, 6) });
  },
  clearRecent() {
    set({ recent: [] });
  },
};

const REPLY = ['Ha, yes', 'Doing it tonight', 'Saved that one to the album', 'Who is passing next?', 'Love this circle'];

export const useExtras = () => useSyncExternalStore(extras.sub, extras.get, extras.get);

export const VIBES: { key: Vibe; label: string; line: string }[] = [
  { key: 'entertain', label: 'Entertain me', line: 'Funny, fast, a bit silly' },
  { key: 'inspire', label: 'Inspire me', line: 'Beautiful places and good light' },
  { key: 'surprise', label: 'Surprise me', line: 'Chains that went somewhere odd' },
  { key: 'teach', label: 'Teach me', line: 'Words, skills, tiny lessons' },
  { key: 'create', label: 'Create with me', line: 'Open slots waiting for you' },
  { key: 'relax', label: 'Relax me', line: 'Slow, quiet, soft' },
  { key: 'talk', label: 'Talk to me', line: 'People speaking to camera' },
  { key: 'random', label: 'Random', line: 'Anything, anywhere' },
];

export function countdown(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = t % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return d > 0 ? `${d}D ${p(h)}H` : `${p(h)}:${p(m)}:${p(sec)}`;
}
