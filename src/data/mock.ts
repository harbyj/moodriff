import type { Activity, Chain, Collection, Comment, Conversation, Link, Person, SceneSpec } from './types';

// A globally diverse cast. "you" is the person holding the phone.
export const PEOPLE: Record<string, Person> = {
  you: { id: 'you', name: 'You', city: 'Lisbon', tone: '#FF245C', handle: 'you', bio: 'Lisbon. Here for the chains.', followers: 212, following: 180 },
  noor: { id: 'noor', verified: true, name: 'Noor', city: 'Doha', tone: '#7A6A55', handle: 'noor.doha', bio: 'Golden hour is a personality. Started the red cup.', followers: 8420, following: 310 },
  mateo: { id: 'mateo', verified: true, name: 'Mateo', city: 'Mexico City', tone: '#4F4033', handle: 'mateo.cdmx', bio: 'Kitchen-table filmmaker. CDMX.', followers: 3105, following: 402 },
  sam: { id: 'sam', name: 'Sam', city: 'London', tone: '#4B5260', handle: 'samuel.ldn', bio: 'Rooftops, grey skies, good catches.', followers: 1987, following: 250 },
  ada: { id: 'ada', name: 'Ada', city: 'Nairobi', tone: '#56634A', handle: 'ada.nbo', bio: 'Balcony gardener. Takes the other take.', followers: 2640, following: 198 },
  jonas: { id: 'jonas', name: 'Jonas', city: 'Berlin', tone: '#3F4A5A', handle: 'jonas.b', bio: 'Berlin streets after dark.', followers: 740, following: 301 },
  yuna: { id: 'yuna', verified: true, name: 'Yuna', city: 'Seoul', tone: '#6A4A52', meta: 'CAUGHT 3 OF YOURS', handle: 'yuna.seoul', bio: 'Windows and soft light. Seoul.', followers: 12800, following: 420 },
  priya: { id: 'priya', verified: true, name: 'Priya', city: 'Mumbai', tone: '#5D5340', meta: 'ACTIVE NOW', handle: 'priya.mum', bio: 'Mumbai table scenes, mostly chai.', followers: 5320, following: 388 },
  lucas: { id: 'lucas', name: 'Lucas', city: 'São Paulo', tone: '#3F5257', meta: 'ACTIVE 1H AGO', handle: 'lucas.sp', bio: 'Parks, dogs, São Paulo.', followers: 2210, following: 276 },
  amara: { id: 'amara', name: 'Amara', city: 'Lagos', tone: '#604A3A', meta: 'NEW HERE', handle: 'amara.lag', bio: 'New here. Lagos sunsets.', followers: 96, following: 61 },
  elif: { id: 'elif', verified: true, name: 'Elif', city: 'Istanbul', tone: '#4A3A30', handle: 'elif.ist', bio: 'I end chains. Istanbul.', followers: 6650, following: 233 },
  kenji: { id: 'kenji', verified: true, name: 'Kenji', city: 'Osaka', tone: '#3B4752', handle: 'kenji.osk', bio: 'Neon and rain.', followers: 4410, following: 190 },
  sofia: { id: 'sofia', name: 'Sofia', city: 'Buenos Aires', tone: '#5A4148', handle: 'sofia.ba', bio: 'Buenos Aires, one window at a time.', followers: 1530, following: 240 },
};

export const FRIENDS = ['yuna', 'priya', 'lucas', 'amara'];

const S = (s: Partial<SceneSpec> & Pick<SceneSpec, 'kind' | 'sky'>): SceneSpec => ({
  light: '#FFD9A0',
  surface: '#2A211B',
  enter: 'left',
  exit: 'right',
  ...s,
});

export const SCENES = {
  dohaGold: S({ kind: 'window', sky: ['#C88A4E', '#4A3524'], light: '#FFD08A', surface: '#3A2A1E' }),
  cdmxKitchen: S({ kind: 'kitchen', sky: ['#6B4A30', '#2A1D15'], light: '#FFB866', surface: '#3B2A20' }),
  londonRoof: S({ kind: 'rooftop', sky: ['#8E97A3', '#3B414B'], light: '#DDE3EA', surface: '#2B2F36' }),
  nairobiBalcony: S({ kind: 'balcony', sky: ['#9DB07E', '#3A4630'], light: '#F4F0C8', surface: '#3C4431' }),
  berlinStreet: S({ kind: 'street', sky: ['#5D6878', '#232831'], light: '#B9C6D8', surface: '#2A2E35' }),
  seoulWindow: S({ kind: 'window', sky: ['#D9C3C2', '#5B4247'], light: '#FFF1E6', surface: '#4A3438' }),
  mumbaiTable: S({ kind: 'table', sky: ['#B07A3E', '#3E2A18'], light: '#FFD9A0', surface: '#4A321C' }),
  saoPauloPark: S({ kind: 'park', sky: ['#7FA6A8', '#2C3D3F'], light: '#E8F4E8', surface: '#2E3B2A' }),
  lagosStreet: S({ kind: 'street', sky: ['#C9925C', '#3D2A1E'], light: '#FFE0B0', surface: '#33261C' }),
  istanbulTable: S({ kind: 'table', sky: ['#8A5A44', '#2E1E17'], light: '#FFC38A', surface: '#3A261C', exit: 'rest' }),
  osakaNeon: S({ kind: 'neon', sky: ['#3A2E5A', '#120F1E'], light: '#FF7AB8', surface: '#1E1A2C' }),
  baNight: S({ kind: 'neon', sky: ['#2B3E5A', '#0F1520'], light: '#7AC8FF', surface: '#1A2230' }),
  youCounter: S({ kind: 'kitchen', sky: ['#7A5C4A', '#2A1F1A'], light: '#FFCF9E', surface: '#3E2C22' }),
} satisfies Record<string, SceneSpec>;

const H = 3600_000;
const now = Date.now();

let seq = 0;
const link = (
  chainId: string,
  author: string,
  parentId: string | null,
  duration: number,
  scene: SceneSpec,
  ago: number,
  id?: string,
): Link => ({
  id: id ?? `${chainId}-${author}-${++seq}`,
  chainId,
  author,
  parentId,
  duration,
  media: { type: 'scene', scene },
  tone: PEOPLE[author].tone,
  createdAt: now - ago * H,
});

function redCup(): Chain {
  const id = 'red-cup';
  const noor = link(id, 'noor', null, 3.4, SCENES.dohaGold, 30, 'rc-noor');
  const mateo = link(id, 'mateo', noor.id, 3.8, SCENES.cdmxKitchen, 20, 'rc-mateo');
  const sam = link(id, 'sam', mateo.id, 4.1, SCENES.londonRoof, 9, 'rc-sam');
  const ada = link(id, 'ada', mateo.id, 3.6, SCENES.nairobiBalcony, 7, 'rc-ada');
  const jonas = link(id, 'jonas', ada.id, 3.2, SCENES.berlinStreet, 3, 'rc-jonas');
  return {
    id,
    title: 'Pass the red cup',
    invitation: 'Pass the red cup. Catch it on your left, pass it on your right.',
    starter: 'noor',
    mood: 'Playful',
    length: 8,
    who: 'friends',
    links: [noor, mateo, sam, ada, jonas],
    cut: [noor.id, mateo.id, sam.id],
    handoffs: [{ linkId: sam.id, to: 'you', expiresAt: now + 19 * H }],
    createdAt: now - 30 * H,
    vibes: ['entertain', 'create'],
  };
}

function doorway(): Chain {
  const id = 'doorway';
  const a = link(id, 'yuna', null, 3.0, SCENES.osakaNeon, 40, 'dw-yuna');
  const b = link(id, 'lucas', a.id, 4.4, SCENES.saoPauloPark, 30, 'dw-lucas');
  const c = link(id, 'elif', b.id, 3.6, SCENES.mumbaiTable, 22, 'dw-elif');
  const d = link(id, 'kenji', c.id, 4.0, SCENES.baNight, 12, 'dw-kenji');
  return {
    id,
    title: 'Tiny dance in a doorway',
    invitation: 'Five seconds of dancing in any doorway. Start where the last one stopped.',
    starter: 'yuna',
    mood: 'Late night',
    length: 6,
    who: 'anyone',
    links: [a, b, c, d],
    cut: [a.id, b.id, c.id, d.id],
    handoffs: [],
    createdAt: now - 40 * H,
    vibes: ['entertain', 'surprise'],
  };
}

function window_(): Chain {
  const id = 'window';
  const a = link(id, 'elif', null, 4.6, SCENES.istanbulTable, 14, 'wn-elif');
  const b = link(id, 'sofia', a.id, 3.9, SCENES.seoulWindow, 6, 'wn-sofia');
  const c = link(id, 'priya', b.id, 4.2, SCENES.mumbaiTable, 2, 'wn-priya');
  return {
    id,
    title: 'Morning light, one window each',
    invitation: 'Show the light through your window right now. Pan left to right.',
    starter: 'elif',
    mood: 'Tender',
    length: 5,
    who: 'friends',
    vibes: ['relax', 'inspire'],
    links: [a, b, c],
    cut: [a.id, b.id, c.id],
    handoffs: [],
    createdAt: now - 14 * H,
  };
}

function sunset(): Chain {
  const id = 'sunset';
  const a = link(id, 'priya', null, 4.4, SCENES.mumbaiTable, 50, 'ss-priya');
  const b = link(id, 'amara', a.id, 4.0, SCENES.lagosStreet, 48, 'ss-amara');
  const c = link(id, 'sofia', b.id, 4.8, SCENES.baNight, 44, 'ss-sofia');
  const d = link(id, 'kenji', c.id, 4.2, SCENES.osakaNeon, 41, 'ss-kenji');
  return {
    id,
    title: 'Sunset around the world',
    invitation: 'Film the last light where you are. Tilt down as it goes.',
    starter: 'priya',
    mood: 'Tender',
    length: 4,
    who: 'anyone',
    links: [a, b, c, d],
    cut: [a.id, b.id, c.id, d.id],
    handoffs: [],
    createdAt: now - 50 * H,
    vibes: ['relax', 'inspire'],
  };
}

function words(): Chain {
  const id = 'words';
  const a = link(id, 'ada', null, 3.5, SCENES.nairobiBalcony, 26, 'wd-ada');
  const b = link(id, 'jonas', a.id, 3.0, SCENES.berlinStreet, 20, 'wd-jonas');
  const c = link(id, 'lucas', b.id, 3.4, SCENES.saoPauloPark, 11, 'wd-lucas');
  return {
    id,
    title: 'Teach me one word in your language',
    invitation: 'Say one word you love, what it means, and point to it.',
    starter: 'ada',
    mood: 'Playful',
    length: 9,
    who: 'anyone',
    links: [a, b, c],
    cut: [a.id, b.id, c.id],
    handoffs: [],
    createdAt: now - 26 * H,
    vibes: ['teach', 'talk', 'create'],
  };
}

function knock(): Chain {
  const id = 'knock';
  const a = link(id, 'jonas', null, 4.0, SCENES.berlinStreet, 36, 'kn-jonas');
  const b = link(id, 'mateo', a.id, 3.6, SCENES.cdmxKitchen, 30, 'kn-mateo');
  const c = link(id, 'yuna', b.id, 4.2, SCENES.seoulWindow, 18, 'kn-yuna');
  const d = link(id, 'sam', b.id, 3.8, SCENES.londonRoof, 15, 'kn-sam');
  const e = link(id, 'elif', d.id, 3.3, SCENES.istanbulTable, 6, 'kn-elif');
  return {
    id,
    title: 'The endless movie: someone knocks',
    invitation: 'Ten seconds each. Someone knocks on a door. What happens next is yours.',
    starter: 'jonas',
    mood: 'Chaotic',
    length: 10,
    who: 'anyone',
    links: [a, b, c, d, e],
    cut: [a.id, b.id, c.id],
    handoffs: [],
    createdAt: now - 36 * H,
    vibes: ['surprise', 'entertain', 'create'],
  };
}

/** A chain you started, so the starter's controls can be tried. */
function mine(): Chain {
  const id = 'mine';
  const a = link(id, 'you', null, 3.6, SCENES.youCounter, 14, 'mn-you');
  const b = link(id, 'lucas', a.id, 3.2, SCENES.saoPauloPark, 9, 'mn-lucas');
  const c = link(id, 'priya', a.id, 3.8, SCENES.mumbaiTable, 7, 'mn-priya');
  const d = link(id, 'kenji', b.id, 3.4, SCENES.osakaNeon, 3, 'mn-kenji');
  return {
    id,
    title: 'Show me your morning in one shot',
    invitation: 'One shot of your morning. No cuts. Hand it on with your coffee.',
    starter: 'you',
    mood: 'Tender',
    length: 6,
    who: 'anyone',
    links: [a, b, c, d],
    cut: [a.id, b.id, d.id],
    handoffs: [],
    createdAt: now - 14 * H,
    vibes: ['relax', 'inspire'],
    remix: 'anyone',
  };
}

export function seedChains(): Chain[] {
  return [redCup(), doorway(), window_(), knock(), sunset(), words(), mine()];
}

/** Links that arrive later in the story, so the "come back" moment can be played. */
export function laterLinks(chainId: string, afterId: string): Link[] {
  const order: [string, SceneSpec, number][] = [
    ['yuna', SCENES.seoulWindow, 3.0],
    ['lucas', SCENES.saoPauloPark, 5.0],
    ['amara', SCENES.lagosStreet, 3.0],
    ['elif', SCENES.istanbulTable, 3.0],
  ];
  let parent = afterId;
  return order.map(([who, scene, d], i) => {
    const l = link(chainId, who, parent, d, scene, 2 - i * 0.3, `${chainId}-later-${who}`);
    parent = l.id;
    return l;
  });
}

export function seedCollection(): Collection {
  const p = (author: string, city: string, tone: string, caption: string) => ({
    id: `ph-${author}-${city}`,
    author,
    city,
    tone,
    caption,
  });
  return {
    id: 'daily-red',
    prompt: 'Something red on your street',
    closesAt: now + 6 * H + 12 * 60_000 + 40_000,
    total: 1284,
    cities: 41,
    photos: [
      p('kenji', 'Tokyo', '#5A3A3E', 'A red torii gate'),
      p('sam', 'London', '#4B5260', 'Red bus through rain'),
      p('mateo', 'Mexico City', '#6A3A30', 'Red taxi, Roma Norte'),
      p('yuna', 'Seoul', '#5D5340', 'Red neon sign'),
      p('you', 'Lisbon', '#4F4033', 'Red tram on a hill'),
      p('sofia', 'Toronto', '#3F5257', 'Red mailbox in snow'),
      p('noor', 'Doha', '#7A6A55', 'Red lantern in a souk'),
      p('ada', 'Nairobi', '#56634A', 'Red matatu lights'),
    ].map((x) => (x.author === 'you' ? { ...x, author: 'jonas' } : x)),
  };
}

export function seedActivity(): Activity[] {
  return [
    {
      id: 'a-handoff',
      kind: 'open',
      chainId: 'red-cup',
      title: 'Sam passed you the red cup',
      meta: 'PASS THE RED CUP · 19H LEFT TO CATCH IT',
      at: now - 9 * H,
      unread: true,
    },
    {
      id: 'a-daily',
      kind: 'daily',
      title: "Today's collection closes tonight",
      meta: '1,284 PHOTOS · 06:12:40 LEFT',
      at: now - 2 * H,
      unread: true,
    },
  ];
}

const M = 60_000;
export function seedConversations(): Conversation[] {
  const t = Date.now();
  return [
    {
      id: 'chat-red-cup',
      kind: 'chain',
      chainId: 'red-cup',
      unread: 2,
      messages: [
        { id: 'm1', author: 'system', text: 'Noor started the chain', at: t - 30 * 60 * M, linkId: 'rc-noor' },
        { id: 'm2', author: 'noor', text: 'Rule one: the cup never touches the floor.', at: t - 29 * 60 * M },
        { id: 'm3', author: 'system', text: 'Mateo caught it', at: t - 20 * 60 * M, linkId: 'rc-mateo' },
        { id: 'm4', author: 'mateo', text: 'Catching it with a tortilla press was not my best idea', at: t - 20 * 60 * M + 4 * M },
        { id: 'm5', author: 'system', text: 'Ada caught it too, so there are two takes now', at: t - 7 * 60 * M, linkId: 'rc-ada' },
        { id: 'm6', author: 'system', text: 'Sam caught it', at: t - 9 * 60 * M, linkId: 'rc-sam' },
        { id: 'm7', author: 'sam', text: 'Rooftop in the drizzle, very London of me', at: t - 9 * 60 * M + 2 * M },
        { id: 'm8', author: 'noor', text: 'Both takes are great. Sam stays in The Cut, Ada you should start a sequel', at: t - 3 * 60 * M },
      ].sort((a, b) => a.at - b.at),
    },
    {
      id: 'chat-doorway',
      kind: 'chain',
      chainId: 'doorway',
      unread: 0,
      messages: [
        { id: 'd1', author: 'system', text: 'Yuna started the chain', at: t - 40 * 60 * M },
        { id: 'd2', author: 'yuna', text: 'Any doorway counts. Fridge doors too.', at: t - 39 * 60 * M },
        { id: 'd3', author: 'kenji', text: 'Train doors in Osaka count right', at: t - 12 * 60 * M },
      ],
    },
    {
      id: 'dm-sam',
      kind: 'dm',
      with: 'sam',
      unread: 1,
      messages: [
        { id: 's1', author: 'system', text: 'Sam passed you the red cup', at: t - 9 * 60 * M, linkId: 'rc-sam' },
        { id: 's2', author: 'sam', text: 'Your turn! Catch it on the left, I threw it hard', at: t - 9 * 60 * M + M },
      ],
    },
    {
      id: 'dm-yuna',
      kind: 'dm',
      with: 'yuna',
      unread: 0,
      messages: [
        { id: 'y1', author: 'yuna', text: 'Loved your window one last week', at: t - 50 * 60 * M },
        { id: 'y2', author: 'you', text: 'Thank you! Yours made me get up early', at: t - 49 * 60 * M },
      ],
    },
  ];
}

/** Canned replies so chat feels alive in the prototype. */
export const REPLIES: Record<string, string[]> = {
  noor: ['Love that', 'Haha yes', 'Keep it moving!'],
  sam: ['Ha, nice', 'Go go go', 'Throw it harder next time'],
  yuna: ['On it', 'Give me an hour, the light is bad', 'Ooh okay'],
  priya: ['Chai break first', 'Yes!!'],
  lucas: ['Bora!', 'Taking the dog with me'],
  amara: ['First chain, so excited', 'How long do I have?'],
  mateo: ['Jajaja', 'Bien'],
};

export function seedComments(): Comment[] {
  const t = Date.now();
  const c = (
    id: string,
    chainId: string,
    author: string,
    text: string,
    minsAgo: number,
    extra: Partial<Comment> = {},
  ): Comment => ({ id, chainId, author, text, at: t - minsAgo * M, likes: 0, liked: false, reactions: {}, mine: [], ...extra });
  return [
    c('cm1', 'red-cup', 'kenji', 'The whip from Doha to Mexico City is so clean. How did you two line up the cup?', 180, { linkId: 'rc-mateo', likes: 41, reactions: { '🔥': 12, '😮': 3 }, pinned: true }),
    c('cm1a', 'red-cup', 'mateo', 'Ten takes and a lot of tortillas', 170, { parentId: 'cm1', likes: 19, reactions: { '😂': 8 } }),
    c('cm1b', 'red-cup', 'noor', '@kenji rule one helped. The cup never touches the floor', 160, { parentId: 'cm1', likes: 7 }),
    c('cm2', 'red-cup', 'sofia', 'London drizzle is the best link so far', 90, { linkId: 'rc-sam', likes: 23, reactions: { '❤️': 9 } }),
    c('cm3', 'red-cup', 'priya', 'Ada’s take should get its own chain', 55, { linkId: 'rc-ada', likes: 12, reactions: { '👏': 4 } }),
    c('cm3a', 'red-cup', 'ada', 'Working on it. Nairobi sequel soon', 50, { parentId: 'cm3', likes: 6 }),
    c('cm4', 'red-cup', 'elif', 'Who catches it next? Istanbul is ready', 12, { likes: 3 }),
    c('cm5', 'doorway', 'sam', 'Kenji’s train door is perfect timing', 70, { linkId: 'dw-kenji', likes: 18, reactions: { '🔥': 5 } }),
    c('cm6', 'doorway', 'amara', 'Fridge door counts, I am joining', 30, { likes: 4 }),
    c('cm7', 'window', 'lucas', 'That light in Buenos Aires', 40, { linkId: 'wn-sofia', likes: 15, reactions: { '❤️': 6 } }),
  ];
}

export function seedRiffs(): Record<string, { count: number; mine: boolean }> {
  return { 'red-cup': { count: 1284, mine: false }, doorway: { count: 642, mine: false }, window: { count: 377, mine: false } };
}
