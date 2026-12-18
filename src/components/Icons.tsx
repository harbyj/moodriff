import type { ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * MoodRiff icons: drawn on a 24 grid with a heavy, rounded stroke so they sit
 * next to Nunito's soft terminals. Round caps and joins everywhere, soft
 * corners (radius 4+), and filled variants (`active`) for selected states.
 * Small sizes get a touch more weight so they read the same optically.
 */
type P = { size?: number; c?: string; fill?: string; w?: number; active?: boolean };

const weight = (size: number, w?: number) => w ?? (size <= 14 ? 2.6 : size <= 18 ? 2.4 : 2.2);

function Ico({ size, c, w, children, fill = 'none' }: { size: number; c: string; w?: number; children: ReactNode; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={weight(size, w)} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </Svg>
  );
}

// Holes in filled shapes use even-odd paths, so they show whatever is behind.
const EO = { fillRule: 'evenodd' as const, clipRule: 'evenodd' as const };

export const IconWatch = ({ size = 20, c = '#fff', active, w }: P) =>
  active ? (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path {...EO} fill={c} d="M8 4h8a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5zm2.2 5.2v5.6c0 .8.9 1.3 1.6.9l4.4-2.8c.6-.4.6-1.4 0-1.8l-4.4-2.8c-.7-.4-1.6.1-1.6.9z" />
    </Svg>
  ) : (
    <Ico size={size} c={c} w={w}>
      <Rect x={3.5} y={4.5} width={17} height={15} rx={4.5} />
      <Path d="M10.4 9.6v4.8l3.9-2.4z" fill={c} />
    </Ico>
  );

export const IconYou = ({ size = 20, c = '#fff', active, w }: P) =>
  active ? (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={c}>
      <Circle cx={12} cy={8.4} r={4.4} />
      <Path d="M4 19.2c0-3.6 3.6-6 8-6s8 2.4 8 6c0 .8-.6 1.3-1.4 1.3H5.4c-.8 0-1.4-.5-1.4-1.3z" />
    </Svg>
  ) : (
    <Ico size={size} c={c} w={w}>
      <Circle cx={12} cy={8.5} r={3.9} />
      <Path d="M5 19.3c.6-3.2 3.4-5.3 7-5.3s6.4 2.1 7 5.3" />
    </Ico>
  );

export const IconPlus = ({ size = 18, c = '#000', w = 2.8 }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M12 5.5v13M5.5 12h13" />
  </Ico>
);

export const IconBell = ({ size = 20, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : 'none'}>
    <Path d="M6.2 10.4a5.8 5.8 0 0 1 11.6 0v3.8l1.5 2.4c.4.7 0 1.4-.8 1.4H5.5c-.8 0-1.2-.7-.8-1.4l1.5-2.4z" />
    <Path d="M10 20.2a2.2 2.2 0 0 0 4 0" fill="none" />
  </Ico>
);

export const IconBookmark = ({ size = 22, c = '#fff', fill = 'none', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : fill}>
    <Path d="M7.5 3.8h9a1.8 1.8 0 0 1 1.8 1.8v13.6c0 .9-1 1.4-1.7.9L12 16.8l-4.6 3.3c-.7.5-1.7 0-1.7-.9V5.6a1.8 1.8 0 0 1 1.8-1.8z" />
  </Ico>
);

export const IconShare = ({ size = 22, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M12 14.5V4M8 7.8L12 4l4 3.8" />
    <Path d="M8.5 11H7.2A2.2 2.2 0 0 0 5 13.2v4.6A2.2 2.2 0 0 0 7.2 20h9.6a2.2 2.2 0 0 0 2.2-2.2v-4.6a2.2 2.2 0 0 0-2.2-2.2h-1.3" />
  </Ico>
);

export const IconPlay = ({ size = 14, c = '#000' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 5.3v13.4c0 1.2 1.3 1.9 2.3 1.3l10.4-6.7c.9-.6.9-2 0-2.6L9.3 4c-1-.6-2.3.1-2.3 1.3z" fill={c} />
  </Svg>
);

export const IconPause = ({ size = 14, c = '#000' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={5.5} y={4} width={4.8} height={16} rx={2.4} fill={c} />
    <Rect x={13.7} y={4} width={4.8} height={16} rx={2.4} fill={c} />
  </Svg>
);

export const IconBack = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w ?? 2.6}>
    <Path d="M14.5 5.5L8 12l6.5 6.5" />
  </Ico>
);

export const IconClose = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w ?? 2.5}>
    <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </Ico>
);

export const IconGhost = ({ size = 16, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M6 19.5V10.5a6 6 0 0 1 12 0v9l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4z" />
    <Circle cx={9.8} cy={10.6} r={0.6} fill={c} />
    <Circle cx={14.2} cy={10.6} r={0.6} fill={c} />
  </Ico>
);

export const IconFlip = ({ size = 22, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4.5 9.5h11.5M13 6.2l3.3 3.3L13 12.8" />
    <Path d="M19.5 14.5H8M11 17.8l-3.3-3.3L11 11.2" />
  </Ico>
);

export const IconChevron = ({ size = 16, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w ?? 2.6}>
    <Path d="M9.5 5.5L16 12l-6.5 6.5" />
  </Ico>
);

export const IconClock = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Circle cx={12} cy={12} r={8.3} />
    <Path d="M12 7.8V12l2.8 1.8" />
  </Ico>
);

export const IconCut = ({ size = 18, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={4} y={4} width={16} height={16} rx={5} />
    <Path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
  </Ico>
);

export const IconPhoto = ({ size = 18, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={3.8} y={4} width={16.4} height={16} rx={4.5} />
    <Circle cx={9.2} cy={9.3} r={1.5} fill={c} />
    <Path d="M4.5 16.8l4-3.6a1.6 1.6 0 0 1 2.1 0l1.9 1.6 2.4-2.1a1.6 1.6 0 0 1 2.1 0l2.6 2.3" />
  </Ico>
);

export const IconMenu = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M5 7.5h14M5 12h14M5 16.5h9" />
  </Ico>
);

export const IconFastForward = ({ size = 16, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={c}>
    <Path d="M3 7.2v9.6c0 .9 1 1.4 1.7.9l6.5-4.8c.6-.4.6-1.4 0-1.8L4.7 6.3C4 5.8 3 6.3 3 7.2zM12 7.2v9.6c0 .9 1 1.4 1.7.9l6.5-4.8c.6-.4.6-1.4 0-1.8l-6.5-4.8c-.7-.5-1.7 0-1.7.9z" />
  </Svg>
);

/** Speech bubble, echoing the tail in the brand's first link. */
export const IconChat = ({ size = 22, c = '#fff', active, w }: P) =>
  active ? (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path {...EO} fill={c} d="M8.5 4h7a6 6 0 0 1 0 12h-4.6l-4 3.3c-.8.6-1.9.1-1.9-.9v-3.1A6 6 0 0 1 8.5 4zM8.6 10a1.2 1.2 0 1 0 0 .01zm3.4 0a1.2 1.2 0 1 0 0 .01zm3.4 0a1.2 1.2 0 1 0 0 .01z" />
    </Svg>
  ) : (
    <Ico size={size} c={c} w={w}>
      <Path d="M8.5 4.5h7a5.5 5.5 0 0 1 0 11h-4.8l-4 3.2c-.3.3-.7 0-.7-.4v-3.4A5.5 5.5 0 0 1 8.5 4.5z" />
    </Ico>
  );

export const IconDownload = ({ size = 22, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M12 4.2v10.3M7.8 10.6L12 14.8l4.2-4.2" />
    <Path d="M5 15.5v1.8A2.7 2.7 0 0 0 7.7 20h8.6a2.7 2.7 0 0 0 2.7-2.7v-1.8" />
  </Ico>
);

export const IconSend = ({ size = 18, c = '#000', w }: P) => (
  <Ico size={size} c={c} w={w ?? 2.7}>
    <Path d="M12 18.5v-13M6.5 11L12 5.5l5.5 5.5" />
  </Ico>
);

export const IconGear = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M10.3 3.8h3.4l.6 2.3 1.8 1 2.3-.6 1.7 2.9-1.7 1.7v2l1.7 1.7-1.7 2.9-2.3-.6-1.8 1-.6 2.3h-3.4l-.6-2.3-1.8-1-2.3.6-1.7-2.9 1.7-1.7v-2L3.9 9.4l1.7-2.9 2.3.6 1.8-1z" />
    <Circle cx={12} cy={12} r={2.8} />
  </Ico>
);

export const IconComment = ({ size = 22, c = '#fff', fill = 'none', active, w }: P) =>
  active || fill !== 'none' ? (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path {...EO} fill={c} d="M7 4h10a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-5.6l-4.3 3.2c-.7.5-1.6 0-1.6-.8v-2.4A3 3 0 0 1 4 14.5V7a3 3 0 0 1 3-3zm1.5 5.2a1 1 0 0 0 0 2h7a1 1 0 0 0 0-2zm0 3.4a1 1 0 0 0 0 2h4.5a1 1 0 0 0 0-2z" />
    </Svg>
  ) : (
    <Ico size={size} c={c} w={w}>
      <Path d="M7 4.5h10A2.5 2.5 0 0 1 19.5 7v7.5A2.5 2.5 0 0 1 17 17h-5.7L7 20.2V17a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5z" />
      <Path d="M8.8 9.8h6.4M8.8 13h3.8" />
    </Ico>
  );

export const IconMore = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={c}>
    <Circle cx={5.5} cy={12} r={2.1} />
    <Circle cx={12} cy={12} r={2.1} />
    <Circle cx={18.5} cy={12} r={2.1} />
  </Svg>
);

export const IconHeart = ({ size = 16, c = '#fff', fill = 'none', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : fill}>
    <Path d="M12 19.6c-.4 0-.8-.1-1.1-.4C7.6 16.6 4.3 13.6 4.3 9.8A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 7.7 2.1c0 3.8-3.3 6.8-6.6 9.4-.3.3-.7.4-1.1.4z" />
  </Ico>
);

export const IconSound = ({ size = 20, c = '#fff', fill, w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4.5 10.2v3.6c0 .8.6 1.4 1.4 1.4h2.2l3.6 3.1c.6.5 1.5.1 1.5-.7V6.4c0-.8-.9-1.2-1.5-.7L8.1 8.8H5.9c-.8 0-1.4.6-1.4 1.4z" fill={fill ?? 'none'} />
    <Path d="M16.2 9.2a4 4 0 0 1 0 5.6M18.7 6.7a7.6 7.6 0 0 1 0 10.6" />
  </Ico>
);

export const IconMute = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4.5 10.2v3.6c0 .8.6 1.4 1.4 1.4h2.2l3.6 3.1c.6.5 1.5.1 1.5-.7V6.4c0-.8-.9-1.2-1.5-.7L8.1 8.8H5.9c-.8 0-1.4.6-1.4 1.4z" />
    <Path d="M16.5 9.8l4.4 4.4M20.9 9.8l-4.4 4.4" />
  </Ico>
);

export const IconFilm = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={3.8} y={4.5} width={16.4} height={15} rx={4} />
    <Path d="M8.2 4.8v14.4M15.8 4.8v14.4M4 9.6h4M4 14.4h4M16 9.6h4M16 14.4h4" />
  </Ico>
);

export const IconFrame = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4 8.5V7a3 3 0 0 1 3-3h1.5M15.5 4H17a3 3 0 0 1 3 3v1.5M20 15.5V17a3 3 0 0 1-3 3h-1.5M8.5 20H7a3 3 0 0 1-3-3v-1.5" />
    <Circle cx={12} cy={12} r={3} />
  </Ico>
);

export const IconLinkCopy = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M10.2 13.8a3.9 3.9 0 0 0 5.6 0l2.9-2.9a3.9 3.9 0 0 0-5.6-5.6l-.9.9" />
    <Path d="M13.8 10.2a3.9 3.9 0 0 0-5.6 0l-2.9 2.9a3.9 3.9 0 0 0 5.6 5.6l.9-.9" />
  </Ico>
);

export const IconFlag = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M6 20.5V4.8" />
    <Path d="M6 5.2c3.5-2 6.5 2 10.5 0 .6-.3 1.3.1 1.3.8v6.8c0 .4-.2.7-.5.9-3.8 1.9-6.8-2-11.3.3" />
  </Ico>
);

export const IconEyeOff = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M3.8 12.2C5.5 8.9 8.5 6.6 12 6.6s6.5 2.3 8.2 5.6c.1.2.1.4 0 .6-1.7 3.3-4.7 5.6-8.2 5.6s-6.5-2.3-8.2-5.6a.7.7 0 0 1 0-.6z" />
    <Circle cx={12} cy={12.5} r={2.5} />
    <Path d="M5 19.5L19 5.5" />
  </Ico>
);

export const IconPin = ({ size = 14, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M9.5 4h5l-.6 5.2 2.9 2.6c.5.5.2 1.4-.6 1.4H7.8c-.8 0-1.1-.9-.6-1.4l2.9-2.6z" />
    <Path d="M12 13.4v6.6" />
  </Ico>
);

export const IconTrash = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4.8 7h14.4M9.5 7V5.6c0-.9.7-1.6 1.6-1.6h1.8c.9 0 1.6.7 1.6 1.6V7" />
    <Path d="M6.8 7l.8 11.2a2 2 0 0 0 2 1.8h4.8a2 2 0 0 0 2-1.8L17.2 7M10.3 11v5M13.7 11v5" />
  </Ico>
);

export const IconSearch = ({ size = 22, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={active ? weight(size, w) + 0.6 : w}>
    <Circle cx={11} cy={11} r={6.3} fill={active ? c : 'none'} />
    <Path d="M15.8 15.8l3.7 3.7" />
  </Ico>
);

export const IconGlobe = ({ size = 14, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Circle cx={12} cy={12} r={8.3} />
    <Path d="M3.9 12h16.2M12 3.8c2.3 2.5 3.4 5.2 3.4 8.2s-1.1 5.7-3.4 8.2M12 3.8c-2.3 2.5-3.4 5.2-3.4 8.2s1.1 5.7 3.4 8.2" />
  </Ico>
);

export const IconSpark = ({ size = 20, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : 'none'}>
    <Path d="M11.1 4.3c.3-.9 1.5-.9 1.8 0l1.2 3.4c.2.6.6 1 1.2 1.2l3.4 1.2c.9.3.9 1.5 0 1.8l-3.4 1.2c-.6.2-1 .6-1.2 1.2l-1.2 3.4c-.3.9-1.5.9-1.8 0l-1.2-3.4c-.2-.6-.6-1-1.2-1.2l-3.4-1.2c-.9-.3-.9-1.5 0-1.8l3.4-1.2c.6-.2 1-.6 1.2-1.2z" />
    <Path d="M18.6 16.6l.4 1c.1.2.2.3.4.4l1 .4-1 .4c-.2.1-.3.2-.4.4l-.4 1-.4-1c-.1-.2-.2-.3-.4-.4l-1-.4 1-.4c.2-.1.3-.2.4-.4z" fill={c} />
  </Ico>
);

export const IconQR = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={4} y={4} width={6.5} height={6.5} rx={2} />
    <Rect x={13.5} y={4} width={6.5} height={6.5} rx={2} />
    <Rect x={4} y={13.5} width={6.5} height={6.5} rx={2} />
    <Path d="M14 14h.01M17.5 14h2.5M14 17.5v2.5M17.5 17.5h.01M20 20h.01" />
  </Ico>
);

export const IconLock = ({ size = 20, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={5} y={10.3} width={14} height={10} rx={3.2} fill={active ? c : 'none'} />
    <Path d="M8.5 10.3V8a3.5 3.5 0 0 1 7 0v2.3" />
  </Ico>
);

export const IconUsers = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Circle cx={9.2} cy={8.8} r={3.3} />
    <Path d="M3.5 19.2c.7-3 2.9-4.7 5.7-4.7s5 1.7 5.7 4.7" />
    <Path d="M15.6 5.8a3.2 3.2 0 0 1 0 6.1M17.6 14.8c1.5.6 2.6 2 3 4.2" />
  </Ico>
);

export const IconHourglass = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M7 4h10M7 20h10" />
    <Path d="M8 4v2.3c0 1.6.8 3.1 2.2 4l1.8 1.2 1.8-1.2c1.4-.9 2.2-2.4 2.2-4V4M8 20v-2.3c0-1.6.8-3.1 2.2-4l1.8-1.2 1.8 1.2c1.4.9 2.2 2.4 2.2 4V20" />
  </Ico>
);

export const IconBolt = ({ size = 20, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : 'none'}>
    <Path d="M13.2 3.8L6 12.7c-.4.5 0 1.3.6 1.3H11l-.9 5.9c-.1.7.8 1.1 1.3.5l7.1-8.9c.4-.5 0-1.3-.6-1.3H13.6l.9-5.9c.1-.7-.8-1.1-1.3-.5z" />
  </Ico>
);

export const IconEdit = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M14.6 5.6l3.8 3.8M5 19l.8-3.9 9.9-9.9a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8.9 18.2z" />
  </Ico>
);

export const IconUpload = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={3.8} y={4} width={16.4} height={16} rx={4.5} />
    <Path d="M12 15.5v-7M9 11.2l3-3 3 3" />
  </Ico>
);

export const IconSplit = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={3.5} y={4.5} width={7.5} height={15} rx={3} />
    <Rect x={13} y={4.5} width={7.5} height={15} rx={3} />
  </Ico>
);

export const IconBook = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M12 6.8c-1.9-1.5-4.6-2-7.2-1.6-.5.1-.8.5-.8 1v11c0 .6.6 1.1 1.2 1 2.4-.4 4.8.1 6.8 1.6 2-1.5 4.4-2 6.8-1.6.6.1 1.2-.4 1.2-1v-11c0-.5-.3-.9-.8-1-2.6-.4-5.3.1-7.2 1.6zM12 6.8v12.9" />
  </Ico>
);

export const IconGrid = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Rect x={3.5} y={3.5} width={17} height={17} rx={4.5} />
    <Path d="M9.2 3.8v16.4M14.8 3.8v16.4M3.8 9.2h16.4M3.8 14.8h16.4" />
  </Ico>
);

export const IconFlash = ({ size = 20, c = '#fff', active, w }: P) => (
  <Ico size={size} c={c} w={w} fill={active ? c : 'none'}>
    <Path d="M13.2 3.2 5.8 13.1c-.4.5 0 1.2.6 1.2h4.6l-1 6.1c-.1.6.6.9 1 .4l7.4-9.9c.4-.5 0-1.2-.6-1.2h-4.6l1-6.1c.1-.6-.6-.9-1-.4z" />
  </Ico>
);

export const IconTimer = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Circle cx={12} cy={13.4} r={7.4} />
    <Path d="M12 9.6v3.8l2.4 1.6M9.6 2.8h4.8M18.6 6.2l1.2-1.2" />
  </Ico>
);

export const IconSliders = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M4 7.5h9M17.5 7.5H20M4 16.5h2.5M11 16.5h9" />
    <Circle cx={15.2} cy={7.5} r={2.3} />
    <Circle cx={8.8} cy={16.5} r={2.3} />
  </Ico>
);

export const IconChart = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M5 19.5V13M10 19.5V8.5M15 19.5V11M20 19.5V5" />
  </Ico>
);

export const IconEye = ({ size = 20, c = '#fff', w }: P) => (
  <Ico size={size} c={c} w={w}>
    <Path d="M2.8 12c2-4 5.3-6.2 9.2-6.2s7.2 2.2 9.2 6.2c-2 4-5.3 6.2-9.2 6.2S4.8 16 2.8 12z" />
    <Circle cx={12} cy={12} r={2.8} />
  </Ico>
);
