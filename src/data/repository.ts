import type { Activity, Chain, Collection, Link, Media, Mood } from './types';

/**
 * Everything the UI needs from a backend. The prototype uses an in-memory
 * implementation (mockRepository.ts); a real API client can implement the same
 * interface without touching screens.
 */
export interface Snapshot {
  chains: Chain[];
  collection: Collection;
  activity: Activity[];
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
  passLink(chainId: string, linkId: string, to: string): void;
  createChain(input: NewChainInput): Chain;
  addPhoto(uri: string | undefined, caption: string): void;
  markActivityRead(): void;
  /** Prototype only: fast-forward time so the next part of the story arrives. */
  advanceStory(): void;
}
