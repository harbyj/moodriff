import type { Activity, Chain, Collection, Comment, Conversation, Link, Media, Mood, Riffs } from './types';

/**
 * Everything the UI needs from a backend. The prototype uses an in-memory
 * implementation (mockRepository.ts); a real API client can implement the same
 * interface without touching screens.
 */
export interface Snapshot {
  chains: Chain[];
  collection: Collection;
  activity: Activity[];
  conversations: Conversation[];
  comments: Comment[];
  riffs: Record<string, Riffs>;
  /** Views per link. */
  views: Record<string, number>;
  /** People you follow. */
  follows: Record<string, boolean>;
  me: { id: 'you'; onboarded: boolean; joined: boolean };
  /** Prototype only: how far the "come back later" story has moved. */
  story: 'waiting' | 'caught' | 'finished';
}

export interface NewChainInput {
  format: 'chain' | 'collection';
  invitation: string;
  length: number;
  mood: Mood;
  who: 'friends' | 'anyone';
}

export interface MoodRiffRepository {
  getSnapshot(): Snapshot;
  subscribe(listener: () => void): () => void;

  finishOnboarding(join: boolean): void;
  addLink(chainId: string, parentId: string | null, media: Media, duration: number, caption?: string): Link;
  passLink(chainId: string, linkId: string, to: string, note?: string): void;
  sendMessage(conversationId: string, text: string, extra?: { replyTo?: string; linkId?: string }): void;
  /** Returns the DM conversation with a person, creating it if needed. */
  openDM(personId: string): string;
  markConversationRead(conversationId: string): void;
  toggleFollowPerson(personId: string): void;
  createChain(input: NewChainInput): Chain;
  addPhoto(uri: string | undefined, caption: string): void;
  markActivityRead(): void;

  addComment(chainId: string, text: string, opts?: { parentId?: string; linkId?: string }): Comment;
  toggleCommentLike(commentId: string): void;
  toggleCommentReaction(commentId: string, emoji: string): void;
  /** Only the chain's starter can pin, one comment per chain. */
  togglePin(commentId: string): void;
  deleteComment(commentId: string): void;
  reportComment(commentId: string): void;
  /** Double-tap. Adds a riff; a second double-tap does not remove it. */
  riff(chainId: string): void;
  /** Starter's controls. */
  updateChain(chainId: string, patch: Partial<Pick<Chain, 'closed' | 'remix' | 'who' | 'length' | 'title' | 'invitation'>>): void;
  /** Put a take into The Cut at its position (the starter picks). */
  pickForCut(chainId: string, linkId: string): void;
  /** Remove a link (and anything that follows only it). */
  removeLink(chainId: string, linkId: string): void;
  /** Your own link: change its caption or download setting. */
  editLink(chainId: string, linkId: string, patch: { caption?: string; noDownload?: boolean }): void;
  /** Count a view (once per link per session). */
  view(linkId: string): void;
  unriff(chainId: string): void;
  editComment(commentId: string, text: string): void;
  deleteChain(chainId: string): void;
  /** Prototype only: fast-forward time so the next part of the story arrives. */
  advanceStory(): void;
}
