import type { Link } from './types';

/** Poster frames of the stand-in clips (from assets/clips), for thumbnails and avatars. */
const STILLS: Record<string, number> = {
  'rc-noor': require('@/assets/stills/rc-noor.jpg'),
  'rc-mateo': require('@/assets/stills/rc-mateo.jpg'),
  'rc-sam': require('@/assets/stills/rc-sam.jpg'),
  'rc-ada': require('@/assets/stills/rc-ada.jpg'),
  'rc-jonas': require('@/assets/stills/rc-jonas.jpg'),
  'red-cup-later-yuna': require('@/assets/stills/red-cup-later-yuna.jpg'),
  'red-cup-later-lucas': require('@/assets/stills/red-cup-later-lucas.jpg'),
  'red-cup-later-amara': require('@/assets/stills/red-cup-later-amara.jpg'),
  'red-cup-later-elif': require('@/assets/stills/red-cup-later-elif.jpg'),
  'dw-yuna': require('@/assets/stills/dw-yuna.jpg'),
  'dw-lucas': require('@/assets/stills/dw-lucas.jpg'),
  'dw-elif': require('@/assets/stills/dw-elif.jpg'),
  'dw-kenji': require('@/assets/stills/dw-kenji.jpg'),
  'wn-elif': require('@/assets/stills/wn-elif.jpg'),
  'wn-sofia': require('@/assets/stills/wn-sofia.jpg'),
  'wn-priya': require('@/assets/stills/wn-priya.jpg'),
  'you-standin': require('@/assets/stills/you-standin.jpg'),
};

/** Each person's picture until real profile photos exist: a frame of their own footage. */
const FACE: Record<string, string> = {
  noor: 'rc-noor', mateo: 'rc-mateo', sam: 'rc-sam', ada: 'rc-ada', jonas: 'rc-jonas',
  yuna: 'dw-yuna', lucas: 'dw-lucas', elif: 'wn-elif', kenji: 'dw-kenji', sofia: 'wn-sofia',
  priya: 'wn-priya', amara: 'red-cup-later-amara',
};

export function stillOf(link: Link): number | undefined {
  if (link.media.type !== 'scene') return undefined;
  return STILLS[link.author === 'you' ? 'you-standin' : link.id];
}

export function faceOf(personId: string): number | undefined {
  const k = FACE[personId];
  return k ? STILLS[k] : undefined;
}

export const stillById = (id: string): number | undefined => STILLS[id];
