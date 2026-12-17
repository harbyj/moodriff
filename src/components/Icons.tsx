import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size?: number; c?: string; fill?: string; w?: number };

export const IconWatch = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={3.5} y={5} width={17} height={14} rx={3} />
    <Path d="M10.5 9.5v5l4-2.5z" fill={c} />
  </Svg>
);
export const IconYou = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Circle cx={12} cy={9} r={3.6} />
    <Path d="M5 19.5c1.4-3.2 4-4.6 7-4.6s5.6 1.4 7 4.6" />
  </Svg>
);
export const IconPlus = ({ size = 18, c = '#000', w = 2.6 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round">
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);
export const IconBell = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
    <Path d="M10 20.5a2 2 0 0 0 4 0" />
  </Svg>
);
export const IconBookmark = ({ size = 22, c = '#fff', fill = 'none' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={1.7}>
    <Path d="M7 4h10v16l-5-3.5L7 20z" />
  </Svg>
);
export const IconShare = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" />
  </Svg>
);
export const IconPlay = ({ size = 14, c = '#000' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M6 4l14 8-14 8z" fill={c} />
  </Svg>
);
export const IconPause = ({ size = 14, c = '#000' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={6} y={4} width={4} height={16} rx={1} fill={c} />
    <Rect x={14} y={4} width={4} height={16} rx={1} fill={c} />
  </Svg>
);
export const IconBack = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const IconClose = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round">
    <Path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const IconGhost = ({ size = 16, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8}>
    <Path d="M6 20V10a6 6 0 0 1 12 0v10l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5z" />
  </Svg>
);
export const IconFlip = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Path d="M4 9h12l-3-3M20 15H8l3 3" />
  </Svg>
);
export const IconChevron = ({ size = 16, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8}>
    <Path d="M9 5l7 7-7 7" />
  </Svg>
);
export const IconClock = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8}>
    <Circle cx={12} cy={12} r={8.5} />
    <Path d="M12 7.5V12l3 2" />
  </Svg>
);
export const IconCut = ({ size = 18, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8}>
    <Path d="M5 5h14v14H5z" />
    <Path d="M9 12l2 2 4-4" />
  </Svg>
);
export const IconPhoto = ({ size = 18, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8}>
    <Rect x={4} y={4} width={16} height={16} rx={3} />
    <Circle cx={9} cy={9} r={1.6} />
    <Path d="M5 17l5-5 4 4 2-2 3 3" />
  </Svg>
);
export const IconMenu = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);
export const IconFastForward = ({ size = 16, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={c}>
    <Path d="M3 6l9 6-9 6zM12 6l9 6-9 6z" />
  </Svg>
);
/** Speech bubble, echoing the tail in the brand's first link. */
export const IconChat = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M8 4.5h8a5.5 5.5 0 0 1 0 11h-5.5L6 19.5v-4.3A5.5 5.5 0 0 1 8 4.5z" />
  </Svg>
);
export const IconDownload = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14" />
  </Svg>
);
export const IconSend = ({ size = 18, c = '#000' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 19V5M6 11l6-6 6 6" />
  </Svg>
);
export const IconGear = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Circle cx={12} cy={12} r={3} />
    <Path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
  </Svg>
);
export const IconComment = ({ size = 22, c = '#fff', fill = 'none' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5V16.5h0a2 2 0 0 1-2-2z" />
    <Path d="M8.5 9.5h7M8.5 12.5h4.5" strokeLinecap="round" />
  </Svg>
);
export const IconMore = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={c}>
    <Circle cx={6} cy={12} r={1.8} />
    <Circle cx={12} cy={12} r={1.8} />
    <Circle cx={18} cy={12} r={1.8} />
  </Svg>
);
export const IconHeart = ({ size = 16, c = '#fff', fill = 'none' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={1.8} strokeLinejoin="round">
    <Path d="M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 7.9a3.9 3.9 0 0 1 7.5 1.7C19.5 15 12 19.5 12 19.5z" />
  </Svg>
);
export const IconSound = ({ size = 20, c = '#fff', fill }: P & { fill?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill={fill ?? 'none'} />
    <Path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </Svg>
);
export const IconMute = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" />
    <Path d="M16 9.5l5 5M21 9.5l-5 5" />
  </Svg>
);
export const IconFilm = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={3.5} y={5} width={17} height={14} rx={2.5} />
    <Path d="M3.5 9h17M3.5 15h17M8 5v4M12 5v4M16 5v4M8 15v4M12 15v4M16 15v4" />
  </Svg>
);
export const IconFrame = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Rect x={4} y={4.5} width={16} height={15} rx={2.5} />
    <Path d="M4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 17.5" />
    <Circle cx={15.5} cy={9} r={1.5} />
  </Svg>
);
export const IconLinkCopy = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round">
    <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <Path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>
);
export const IconFlag = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M6 20.5V4.5M6 5h11l-2.5 4L17 13H6" />
  </Svg>
);
export const IconEyeOff = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round">
    <Path d="M3.5 12S6.5 6.5 12 6.5 20.5 12 20.5 12 17.5 17.5 12 17.5 3.5 12 3.5 12z" />
    <Circle cx={12} cy={12} r={2.6} />
    <Path d="M5 19L19 5" />
  </Svg>
);
export const IconPin = ({ size = 14, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" />
  </Svg>
);
export const IconTrash = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinecap="round">
    <Path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />
  </Svg>
);
export const IconSearch = ({ size = 22, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round">
    <Circle cx={11} cy={11} r={6.2} />
    <Path d="M15.6 15.6L20 20" />
  </Svg>
);
export const IconGlobe = ({ size = 14, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9}>
    <Circle cx={12} cy={12} r={8.5} />
    <Path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5S14.5 17.9 12 20.5M12 3.5C9.5 6.1 8.4 8.9 8.4 12s1.1 5.9 3.6 8.5" />
  </Svg>
);
export const IconSpark = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1-5.1-1.9 5.1-1.9z" />
    <Path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
  </Svg>
);
export const IconQR = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={4} y={4} width={6} height={6} rx={1.2} />
    <Rect x={14} y={4} width={6} height={6} rx={1.2} />
    <Rect x={4} y={14} width={6} height={6} rx={1.2} />
    <Path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19h1.5M19 14h1" />
  </Svg>
);
export const IconLock = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={5} y={10.5} width={14} height={9.5} rx={2.5} />
    <Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
  </Svg>
);
export const IconUsers = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Circle cx={9} cy={9} r={3.2} />
    <Path d="M3.5 19c1-2.8 3-4 5.5-4s4.5 1.2 5.5 4" />
    <Path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.5 15.3c1.4.5 2.4 1.7 3 3.7" />
  </Svg>
);
export const IconHourglass = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M7 4h10M7 20h10M8 4c0 4 8 5 8 8s-8 4-8 8M16 4c0 4-8 5-8 8s8 4 8 8" />
  </Svg>
);
export const IconBolt = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M13 3.5L5.5 13.5H12l-1 7 7.5-10H12z" />
  </Svg>
);
export const IconEdit = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M5 19l1-4 9.5-9.5 3 3L9 18z" />
    <Path d="M13.5 7.5l3 3" />
  </Svg>
);
export const IconUpload = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={3.5} y={4.5} width={17} height={15} rx={3} />
    <Path d="M3.5 16l5-4.5 4 3.5 3-2.5 5 4" />
    <Circle cx={15.5} cy={9} r={1.6} />
  </Svg>
);
export const IconSplit = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7}>
    <Rect x={3.5} y={5} width={7.5} height={14} rx={2} />
    <Rect x={13} y={5} width={7.5} height={14} rx={2} />
  </Svg>
);
export const IconBook = ({ size = 20, c = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.7} strokeLinejoin="round">
    <Path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13" />
  </Svg>
);
