import type { Activity, Chain, Collection, Conversation, Link, Media, Mood } from './types';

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
  addLink(chainId: string, parentId: string | null, media: Media, duration: number): Link;
  passLink(chainId: string, linkId: string, to: string, note?: string): void;
  sendMessage(conversationId: string, text: string): void;
  /** Returns the DM conversation with a person, creating it if needed. */
  openDM(personId: string): string;
  markConversationRead(conversationId: string): void;
  toggleFollowPerson(personId: string): void;
  createChain(input: NewChainInput): Chain;
  addPhoto(uri: string | undefined, caption: string): void;
  markActivityRead(): void;
  /** Prototype only: fast-forward time so the next part of the story arrives. */
  advanceStory(): void;
}
