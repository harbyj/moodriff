import { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { LinkMark, Wordmark } from '@/components/Brand';
import { Scene } from '@/components/Scene';
import { Mono, Txt } from '@/components/Txt';
import { laterLinks, PEOPLE, SCENES, seedChains } from '@/data/mock';
import type { Link } from '@/data/types';
import { CONTINENT } from '@/lib/cities';
import { color, font } from '@/theme/tokens';

/**
 * Build tool (web only): renders stand-in clips and credits cards frame by
 * frame so scripts/render-clips.js can turn them into real MP4 files.
 */
type Job = { kind: 'clip'; linkId: string; t: number } | { kind: 'credits'; authors: string[]; title: string };

function allLinks(): Record<string, Link> {
  const out: Record<string, Link> = {};
  for (const c of seedChains()) for (const l of c.links) out[l.id] = l;
  for (const l of laterLinks('red-cup', 'x')) out[l.id] = l;
  out['you-standin'] = { id: 'you-standin', chainId: 'red-cup', author: 'you', parentId: null, duration: 4, media: { type: 'scene', scene: SCENES.youCounter }, tone: color.red, createdAt: 0 };
  return out;
}

export default function Render() {
  const links = useMemo(allLinks, []);
  const [job, setJob] = useState<Job | null>(null);
  const t = useSharedValue(0);
  useEffect(() => {
    (globalThis as unknown as { __job: (j: Job) => void }).__job = (j: Job) => {
      if (j.kind === 'clip') t.value = j.t;
      setJob((prev) => (prev && prev.kind === j.kind && j.kind === 'clip' && prev.kind === 'clip' && prev.linkId === j.linkId ? prev : j));
    };
    (globalThis as unknown as { __links: string[] }).__links = Object.keys(links);
  }, [links, t]);
  if (Platform.OS !== 'web' || !job) return <View style={{ flex: 1, backgroundColor: color.ink }} />;

  if (job.kind === 'clip') {
    const l = links[job.linkId];
    const p = PEOPLE[l.author];
    return (
      <View style={{ width: 540, height: 960, backgroundColor: color.ink }}>
        {l.media.type === 'scene' ? <Scene spec={l.media.scene} progress={t} /> : null}
        <View style={{ position: 'absolute', left: 28, bottom: 30, gap: 6 }}>
          <Wordmark size={30} />
          <Mono c={color.paper} size={13}>{`${p.name} · ${p.city}`}</Mono>
        </View>
      </View>
    );
  }
  const cities = new Set(job.authors.map((a) => PEOPLE[a].city));
  const conts = new Set([...cities].map((c) => CONTINENT[c] ?? c));
  return (
    <View style={{ width: 540, height: 960, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Mono c={color.ash} size={13}>A</Mono>
        <Wordmark size={26} />
        <Mono c={color.ash} size={13}>CHAIN</Mono>
      </View>
      <Txt style={{ fontFamily: font.heavy, fontSize: 56, lineHeight: 58, letterSpacing: -2, textAlign: 'center', paddingHorizontal: 30 }}>{job.title}</Txt>
      <Mono size={12}>{`${job.authors.length} LINKS · ${cities.size} CITIES · ${conts.size} CONTINENTS`}</Mono>
      <View style={{ marginTop: 20, width: 440, flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 }}>
        {job.authors.map((a, k) => (
          <View key={k} style={{ width: '50%', alignItems: 'center', gap: 3 }}>
            <Mono size={10}>{`LINK ${String(k + 1).padStart(2, '0')}`}</Mono>
            <Txt style={{ fontFamily: font.heavy, fontSize: 24, color: a === 'you' ? color.blush : color.paper }}>{PEOPLE[a].name}</Txt>
            <Mono c={color.ash} size={11}>{PEOPLE[a].city}</Mono>
          </View>
        ))}
      </View>
      <View style={{ position: 'absolute', bottom: 40, alignItems: 'center', gap: 8 }}>
        <LinkMark width={44} />
        <Mono c={color.ash} size={11}>MOODRIFF.APP</Mono>
      </View>
    </View>
  );
}
