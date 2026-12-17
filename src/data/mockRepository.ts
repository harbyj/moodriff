import { laterLinks, PEOPLE, seedActivity, seedChains, seedCollection } from './mock';
import type { MoodRiffRepository, NewChainInput, Snapshot } from './repository';
import type { Activity, Chain, Link, Media } from './types';

const H = 3600_000;
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

export function createMockRepository(): MoodRiffRepository {
  let state: Snapshot = {
    chains: seedChains(),
    collection: seedCollection(),
    activity: seedActivity(),
    me: { id: 'you', onboarded: false, joined: false },
    story: 'waiting',
  };
  const listeners = new Set<() => void>();
  const set = (next: Partial<Snapshot>) => {
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  };
  const updateChain = (id: string, fn: (c: Chain) => Chain) =>
    set({ chains: state.chains.map((c) => (c.id === id ? fn(c) : c)) });
  const pushActivity = (a: Omit<Activity, 'id' | 'at' | 'unread'>) =>
    set({ activity: [{ ...a, id: uid('a'), at: Date.now(), unread: true }, ...state.activity] });

  return {
    getSnapshot: () => state,
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },

    finishOnboarding(join) {
      set({ me: { ...state.me, onboarded: true, joined: state.me.joined || join } });
    },

    addLink(chainId, parentId, media: Media, duration) {
      const l: Link = {
        id: uid('l'),
        chainId,
        author: 'you',
        parentId,
        duration,
        media,
        tone: PEOPLE.you.tone,
        createdAt: Date.now(),
      };
      updateChain(chainId, (c) => {
        const last = c.cut[c.cut.length - 1];
        const extendsCut = parentId === last || (parentId === null && c.cut.length === 0);
        return {
          ...c,
          links: [...c.links, l],
          cut: extendsCut ? [...c.cut, l.id] : c.cut,
          handoffs: c.handoffs.filter((h) => !(h.to === 'you' && h.linkId === parentId)),
        };
      });
      set({ activity: state.activity.filter((a) => !(a.kind === 'open' && a.chainId === chainId)) });
      return l;
    },

    passLink(chainId, linkId, to) {
      updateChain(chainId, (c) => ({
        ...c,
        handoffs: [...c.handoffs, { linkId, to, expiresAt: Date.now() + 24 * H }],
      }));
    },

    createChain(input: NewChainInput) {
      const c: Chain = {
        id: uid('c'),
        title: input.invitation.split('.')[0].slice(0, 40) || 'Untitled chain',
        invitation: input.invitation,
        starter: 'you',
        mood: input.mood,
        length: input.length,
        who: input.who,
        links: [],
        cut: [],
        handoffs: [],
        createdAt: Date.now(),
      };
      set({ chains: [c, ...state.chains] });
      return c;
    },

    addPhoto(uri, caption) {
      const col = state.collection;
      set({
        collection: {
          ...col,
          total: col.total + 1,
          photos: [
            { id: uid('ph'), author: 'you', city: PEOPLE.you.city, tone: '#FF245C', caption, uri },
            ...col.photos,
          ],
        },
      });
    },

    markActivityRead() {
      set({ activity: state.activity.map((a) => ({ ...a, unread: false })) });
    },

    advanceStory() {
      const chain = state.chains.find((c) => c.id === 'red-cup');
      if (!chain) return;
      const mine = chain.links.find((l) => l.author === 'you');
      if (!mine) return;
      const later = laterLinks(chain.id, mine.id);
      if (state.story === 'waiting') {
        const [yuna] = later;
        updateChain(chain.id, (c) => ({ ...c, links: [...c.links, yuna], cut: [...c.cut, yuna.id] }));
        set({ story: 'caught' });
        pushActivity({ kind: 'cut', chainId: chain.id, title: 'Your link made The Cut. Noor picked it.', meta: 'PASS THE RED CUP · 1H AGO' });
        pushActivity({ kind: 'caught', chainId: chain.id, title: 'Yuna caught your link', meta: 'LINK 05 · SEOUL · 2H AGO' });
      } else if (state.story === 'caught') {
        const yunaId = chain.cut[chain.cut.length - 1];
        const rest = laterLinks(chain.id, yunaId).slice(1);
        rest[0].parentId = yunaId;
        updateChain(chain.id, (c) => ({ ...c, links: [...c.links, ...rest], cut: [...c.cut, ...rest.map((r) => r.id)] }));
        set({ story: 'finished' });
        pushActivity({ kind: 'finished', chainId: chain.id, title: 'Pass the red cup is finished', meta: '8 LINKS · 8 CITIES · YOUR CREDITS ARE IN' });
      }
    },
  };
}
