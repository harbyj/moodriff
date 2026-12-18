// Domain model. Kept free of UI so a real backend can replace the mock repository.

export type PersonId = string;

export interface Person {
  id: PersonId;
  name: string;
  city: string;
  /** Avatar tint while we have no photos. */
  tone: string;
  meta?: string;
  handle: string;
  bio?: string;
  followers: number;
  following: number;
  /** Blue-tick equivalent: a known creator whose identity MoodRiff has checked. */
  verified?: boolean;
}

/** Procedural stand-in footage until real clips exist. */
export interface SceneSpec {
  kind: 'kitchen' | 'rooftop' | 'balcony' | 'window' | 'street' | 'table' | 'neon' | 'park';
  sky: [string, string];
  light: string;
  surface: string;
  /** Where the cup enters and leaves, so links visually hand off. */
  enter: 'left' | 'bottom';
  exit: 'right' | 'top' | 'rest';
}

export type Media =
  | { type: 'scene'; scene: SceneSpec }
  | { type: 'video'; uri: string };

export interface Link {
  id: string;
  chainId: string;
  author: PersonId;
  /** Link this one follows. null for the opener. */
  parentId: string | null;
  duration: number; // seconds, 2-6
  media: Media;
  /** Tile colour on the timeline (average colour of the footage). */
  tone: string;
  createdAt: number;
  caption?: string;
  /** Author allows people to download this link. */
  noDownload?: boolean;
}

export type Mood = 'Playful' | 'Tender' | 'Chaotic' | 'Late night';

export interface Handoff {
  linkId: string; // the link that was passed on
  to: PersonId;
  expiresAt: number;
}

export interface Chain {
  id: string;
  title: string;
  invitation: string;
  starter: PersonId;
  mood: Mood;
  length: number; // planned number of links, 3-12
  who: 'friends' | 'anyone';
  links: Link[];
  /** The Cut: the starter's picked path, ordered link ids. */
  cut: string[];
  handoffs: Handoff[];
  createdAt: number;
  /** What a viewer can ask for in mood discovery (entertain, relax, teach...). */
  vibes?: Vibe[];
  /** Starter's controls. */
  closed?: boolean;
  remix?: 'anyone' | 'followers' | 'nobody';
}

export type Vibe = 'entertain' | 'inspire' | 'surprise' | 'teach' | 'create' | 'relax' | 'talk' | 'random';

export interface CollectionPhoto {
  id: string;
  author: PersonId;
  city: string;
  tone: string;
  caption: string;
  uri?: string;
}

export interface Collection {
  id: string;
  prompt: string;
  closesAt: number;
  total: number;
  cities: number;
  photos: CollectionPhoto[];
}

export interface Activity {
  id: string;
  kind: 'caught' | 'cut' | 'open' | 'daily' | 'finished';
  chainId?: string;
  title: string;
  meta: string;
  at: number;
  unread: boolean;
}

export interface Message {
  id: string;
  author: PersonId | 'system';
  text: string;
  at: number;
  /** A link this message points at (shown as a clip chip). */
  linkId?: string;
  /** The message this one answers. */
  replyTo?: string;
}

export interface Conversation {
  id: string;
  kind: 'chain' | 'dm';
  chainId?: string;
  /** For DMs: the other person. */
  with?: PersonId;
  messages: Message[];
  unread: number;
}

/**
 * Public comments on a chain, for the audience. Separate from the crew chat,
 * which is only for the people who made links.
 */
export interface Comment {
  id: string;
  chainId: string;
  author: PersonId;
  text: string;
  at: number;
  /** One level of replies: the comment this answers. */
  parentId?: string;
  /** The link the comment is about, shown as a jump chip. */
  linkId?: string;
  likes: number;
  liked: boolean;
  /** Emoji reaction counts, and the ones you added. */
  reactions: Record<string, number>;
  mine: string[];
  pinned?: boolean;
  edited?: boolean;
}

/** Double-tap reactions on a chain. */
export interface Riffs {
  count: number;
  mine: boolean;
}
