import { Asset as ExpoAsset } from 'expo-asset';
import { Platform } from 'react-native';

import type { Chain, Link } from './types';

/**
 * Real MP4 files for the stand-in footage (rendered by scripts/render-clips.js,
 * watermarked). A real backend would return a signed URL per link and per cut.
 */
const CLIPS: Record<string, number> = {
  'rc-noor': require('@/assets/clips/rc-noor.mp4'),
  'rc-mateo': require('@/assets/clips/rc-mateo.mp4'),
  'rc-sam': require('@/assets/clips/rc-sam.mp4'),
  'rc-ada': require('@/assets/clips/rc-ada.mp4'),
  'rc-jonas': require('@/assets/clips/rc-jonas.mp4'),
  'red-cup-later-yuna': require('@/assets/clips/red-cup-later-yuna.mp4'),
  'red-cup-later-lucas': require('@/assets/clips/red-cup-later-lucas.mp4'),
  'red-cup-later-amara': require('@/assets/clips/red-cup-later-amara.mp4'),
  'red-cup-later-elif': require('@/assets/clips/red-cup-later-elif.mp4'),
  'dw-yuna': require('@/assets/clips/dw-yuna.mp4'),
  'dw-lucas': require('@/assets/clips/dw-lucas.mp4'),
  'dw-elif': require('@/assets/clips/dw-elif.mp4'),
  'dw-kenji': require('@/assets/clips/dw-kenji.mp4'),
  'wn-elif': require('@/assets/clips/wn-elif.mp4'),
  'wn-sofia': require('@/assets/clips/wn-sofia.mp4'),
  'wn-priya': require('@/assets/clips/wn-priya.mp4'),
  'you-standin': require('@/assets/clips/you-standin.mp4'),
};

/** Whole-chain films: clips joined with the whip cut, then the credits card. */
const FILMS: Record<string, number> = {
  'red-cup:noor,mateo,sam': require('@/assets/films/red-cup_noor_mateo_sam.mp4'),
  'red-cup:noor,mateo,ada,jonas': require('@/assets/films/red-cup_noor_mateo_ada_jonas.mp4'),
  'red-cup:noor,mateo,sam,you': require('@/assets/films/red-cup_noor_mateo_sam_you.mp4'),
  'red-cup:noor,mateo,sam,you,yuna': require('@/assets/films/red-cup_noor_mateo_sam_you_yuna.mp4'),
  'red-cup:noor,mateo,sam,you,yuna,lucas,amara,elif': require('@/assets/films/red-cup_noor_mateo_sam_you_yuna_lucas_amara_elif.mp4'),
  'doorway:yuna,lucas,elif,kenji': require('@/assets/films/doorway_yuna_lucas_elif_kenji.mp4'),
  'window:elif,sofia,priya': require('@/assets/films/window_elif_sofia_priya.mp4'),
};

export type FileSource =
  | { kind: 'file'; module: number }
  | { kind: 'local'; uri: string };

/** The full file for one link, or undefined if none exists. */
export function clipSource(link: Link): FileSource | undefined {
  if (link.media.type === 'video') return { kind: 'local', uri: link.media.uri };
  const key = link.author === 'you' ? 'you-standin' : link.id;
  return CLIPS[key] ? { kind: 'file', module: CLIPS[key] } : undefined;
}

/** Whether a path contains footage only the server could stitch (your real recording). */
export function needsServerStitch(path: Link[]) {
  return path.some((l) => l.media.type === 'video');
}

export function filmSource(chain: Chain, path: Link[]): FileSource | undefined {
  if (needsServerStitch(path)) return undefined;
  const key = `${chain.id}:${path.map((l) => l.author).join(',')}`;
  return FILMS[key] ? { kind: 'file', module: FILMS[key] } : undefined;
}

/** A local file:// uri for a source, downloading the bundled asset if needed. */
export async function localUri(src: FileSource): Promise<string> {
  if (src.kind === 'local') return src.uri;
  const asset = ExpoAsset.fromModule(src.module);
  if (Platform.OS !== 'web') await asset.downloadAsync();
  return asset.localUri ?? asset.uri;
}
