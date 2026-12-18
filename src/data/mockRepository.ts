import { laterLinks, PEOPLE, REPLIES, seedActivity, seedChains, seedCollection, seedComments, seedConversations, seedRiffs } from './mock';
import type { MoodRiffRepository, NewChainInput, Snapshot } from './repository';
import type { Activity, Chain, Comment, Conversation, Link, Media, Message } from './types';

const H = 3600_000;
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

export function createMockRepository(): MoodRiffRepository {
  let state: Snapshot = {
    chains: seedChains(),
    collection: seedCollection(),
    activity: seedActivity(),
    conversations: seedConversations(),
    comments: seedComments(),
    riffs: seedRiffs(),
    views: {},
    follows: { noor: true, yuna: true, sam: true },
    me: { id: 'you', onboarded: false, joined: false },
    story: 'waiting',
  };
  const listeners = new Set<() => void>();
  const seen = new Set<string>();
  const set = (next: Partial<Snapshot>) => {
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  };
  const updateChain = (id: string, fn: (c: Chain) => Chain) =>
    set({ chains: state.chains.map((c) => (c.id === id ? fn(c) : c)) });
  const postTo = (convId: string, m: Omit<Message, 'id' | 'at'>, bumpUnread = false) =>
    set({
      conversations: state.conversations.map((c) =>
        c.id === convId ? { ...c, messages: [...c.messages, { ...m, id: uid('m'), at: Date.now() }], unread: c.unread + (bumpUnread ? 1 : 0) } : c,
      ),
    });
  const ensureChainChat = (chainId: string) => {
    let c = state.conversations.find((x) => x.kind === 'chain' && x.chainId === chainId);
    if (!c) {
      c = { id: uid('chat'), kind: 'chain', chainId, messages: [], unread: 0 };
      set({ conversations: [c, ...state.conversations] });
    }
    return c.id;
  };
  const ensureDM = (personId: string) => {
    let c = state.conversations.find((x) => x.kind === 'dm' && x.with === personId);
    if (!c) {
      c = { id: uid('dm'), kind: 'dm', with: personId, messages: [], unread: 0 } as Conversation;
      set({ conversations: [c, ...state.conversations] });
    }
    return c.id;
  };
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

    addLink(chainId, parentId, media: Media, duration, caption) {
      const l: Link = {
        caption,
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
      postTo(ensureChainChat(chainId), { author: 'system', text: parentId ? 'You caught it' : 'You started the chain', linkId: l.id });
      return l;
    },

    passLink(chainId, linkId, to, note) {
      updateChain(chainId, (c) => ({
        ...c,
        handoffs: [...c.handoffs, { linkId, to, expiresAt: Date.now() + 24 * H }],
      }));
      const dm = ensureDM(to);
      postTo(dm, { author: 'system', text: `You passed ${PEOPLE[to].name} the ${state.chains.find((c) => c.id === chainId)?.title.toLowerCase() ?? 'chain'}`, linkId });
      if (note?.trim()) postTo(dm, { author: 'you', text: note.trim() });
      const reply = REPLIES[to]?.[0];
      if (reply) setTimeout(() => postTo(dm, { author: to, text: reply }, true), 2500);
    },

    sendMessage(conversationId, text, extra) {
      const t = text.trim();
      if (!t && !extra?.linkId) return;
      postTo(conversationId, { author: 'you', text: t, ...(extra?.replyTo ? { replyTo: extra.replyTo } : {}), ...(extra?.linkId ? { linkId: extra.linkId } : {}) });
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const chain = conv.chainId ? state.chains.find((c) => c.id === conv.chainId) : undefined;
      const who = conv.kind === 'dm' ? conv.with! : chain?.starter;
      const pool = who ? REPLIES[who] : undefined;
      if (who && who !== 'you' && pool) {
        const reply = pool[conv.messages.length % pool.length];
        setTimeout(() => postTo(conversationId, { author: who, text: reply }, true), 1800 + Math.random() * 1500);
      }
    },

    openDM(personId) {
      return ensureDM(personId);
    },

    markConversationRead(conversationId) {
      set({ conversations: state.conversations.map((c) => (c.id === conversationId ? { ...c, unread: 0 } : c)) });
    },

    toggleFollowPerson(personId) {
      set({ follows: { ...state.follows, [personId]: !state.follows[personId] } });
    },

    updateChain(chainId, patch) {
      updateChain(chainId, (c) => ({ ...c, ...patch }));
    },

    pickForCut(chainId, linkId) {
      updateChain(chainId, (c) => {
        const byId = (id: string | null) => c.links.find((l) => l.id === id);
        const up: string[] = [];
        let cur = byId(linkId);
        while (cur) {
          up.unshift(cur.id);
          cur = byId(cur.parentId);
        }
        // then follow the earliest child down
        let tip = byId(linkId);
        while (tip) {
          const kids = c.links.filter((l) => l.parentId === tip!.id).sort((a, b) => a.createdAt - b.createdAt);
          tip = kids[0];
          if (tip) up.push(tip.id);
        }
        return { ...c, cut: up };
      });
    },

    removeLink(chainId, linkId) {
      updateChain(chainId, (c) => {
        const gone = new Set([linkId]);
        let grew = true;
        while (grew) {
          grew = false;
          for (const l of c.links) if (l.parentId && gone.has(l.parentId) && !gone.has(l.id)) {
            gone.add(l.id);
            grew = true;
          }
        }
        const links = c.links.filter((l) => !gone.has(l.id));
        let cut = c.cut.filter((id) => !gone.has(id));
        if (cut.length === 0 && links[0]) cut = [links[0].id];
        return { ...c, links, cut };
      });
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

    addComment(chainId, text, opts = {}) {
      const cm: Comment = {
        id: uid('cm'),
        chainId,
        author: 'you',
        text: text.trim(),
        at: Date.now(),
        parentId: opts.parentId,
        linkId: opts.linkId,
        likes: 0,
        liked: false,
        reactions: {},
        mine: [],
      };
      set({ comments: [...state.comments, cm] });
      // Someone answers, so the thread feels alive in the prototype.
      const parent = opts.parentId ? state.comments.find((c) => c.id === opts.parentId) : undefined;
      const chain = state.chains.find((c) => c.id === chainId);
      const who = parent && parent.author !== 'you' ? parent.author : chain?.starter !== 'you' ? chain?.starter : undefined;
      const pool = who ? REPLIES[who] : undefined;
      if (who && pool) {
        setTimeout(() => {
          set({
            comments: state.comments.map((c) => (c.id === cm.id ? { ...c, likes: c.likes + 1 } : c)).concat({
              id: uid('cm'),
              chainId,
              author: who,
              text: pool[state.comments.length % pool.length],
              at: Date.now(),
              parentId: opts.parentId ?? cm.id,
              likes: 0,
              liked: false,
              reactions: {},
              mine: [],
            }),
          });
        }, 2600);
      }
      return cm;
    },

    toggleCommentLike(id) {
      set({ comments: state.comments.map((c) => (c.id === id ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) } : c)) });
    },

    toggleCommentReaction(id, emoji) {
      set({
        comments: state.comments.map((c) => {
          if (c.id !== id) return c;
          const had = c.mine.includes(emoji);
          const n = (c.reactions[emoji] ?? 0) + (had ? -1 : 1);
          const reactions = { ...c.reactions };
          if (n > 0) reactions[emoji] = n;
          else delete reactions[emoji];
          return { ...c, reactions, mine: had ? c.mine.filter((e) => e !== emoji) : [...c.mine, emoji] };
        }),
      });
    },

    togglePin(id) {
      const target = state.comments.find((c) => c.id === id);
      if (!target) return;
      const on = !target.pinned;
      set({
        comments: state.comments.map((c) =>
          c.chainId === target.chainId ? { ...c, pinned: c.id === id ? on : on ? false : c.pinned } : c,
        ),
      });
    },

    deleteComment(id) {
      set({ comments: state.comments.filter((c) => c.id !== id && c.parentId !== id) });
    },

    reportComment(id) {
      // A real backend queues this for review; the prototype hides it for you.
      set({ comments: state.comments.filter((c) => c.id !== id) });
    },

    unriff(chainId) {
      const r = state.riffs[chainId];
      if (!r?.mine) return;
      set({ riffs: { ...state.riffs, [chainId]: { count: Math.max(0, r.count - 1), mine: false } } });
    },

    editLink(chainId, linkId, patch) {
      updateChain(chainId, (c) => ({ ...c, links: c.links.map((l) => (l.id === linkId ? { ...l, ...patch, caption: patch.caption !== undefined ? patch.caption.trim() || undefined : l.caption } : l)) }));
    },

    view(linkId) {
      if (seen.has(linkId)) return;
      seen.add(linkId);
      set({ views: { ...state.views, [linkId]: (state.views[linkId] ?? 0) + 1 } });
    },

    editComment(id, text) {
      const t = text.trim();
      if (!t) return;
      set({ comments: state.comments.map((c) => (c.id === id ? { ...c, text: t, edited: true } : c)) });
    },

    deleteChain(chainId) {
      set({
        chains: state.chains.filter((c) => c.id !== chainId),
        comments: state.comments.filter((c) => c.chainId !== chainId),
        conversations: state.conversations.filter((c) => c.chainId !== chainId),
      });
    },

    riff(chainId) {
      const r = state.riffs[chainId] ?? { count: 0, mine: false };
      if (r.mine) return;
      set({ riffs: { ...state.riffs, [chainId]: { count: r.count + 1, mine: true } } });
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
        postTo(ensureChainChat(chain.id), { author: 'system', text: 'Yuna caught it', linkId: yuna.id }, true);
        postTo(ensureChainChat(chain.id), { author: 'yuna', text: 'Caught it from my window, thanks for passing it' }, true);
        pushActivity({ kind: 'cut', chainId: chain.id, title: 'Your link made The Cut. Noor picked it.', meta: 'PASS THE RED CUP · 1H AGO' });
        pushActivity({ kind: 'caught', chainId: chain.id, title: 'Yuna caught your link', meta: 'LINK 05 · SEOUL · 2H AGO' });
      } else if (state.story === 'caught') {
        const yunaId = chain.cut[chain.cut.length - 1];
        const rest = laterLinks(chain.id, yunaId).slice(1);
        rest[0].parentId = yunaId;
        updateChain(chain.id, (c) => ({ ...c, links: [...c.links, ...rest], cut: [...c.cut, ...rest.map((r) => r.id)] }));
        set({ story: 'finished' });
        postTo(ensureChainChat(chain.id), { author: 'system', text: 'Elif set the cup down. The chain is finished' }, true);
        postTo(ensureChainChat(chain.id), { author: 'noor', text: 'Eight cities. I am framing this.' }, true);
        pushActivity({ kind: 'finished', chainId: chain.id, title: 'Pass the red cup is finished', meta: '8 LINKS · 8 CITIES · YOUR CREDITS ARE IN' });
      }
    },
  };
}
