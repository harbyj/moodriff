import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Glass } from '@/components/Glass';
import { Grow } from '@/components/Motion';
import { Group, Row, Screen, Section } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pathOf, useSnapshot } from '@/data/store';
import { compactNum, insightsOf } from '@/data/views';
import { darkColors, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

/** How your link is doing. */
export default function Insights() {
  const color = useColors();
  const { chainId, linkId } = useLocalSearchParams<{ chainId: string; linkId: string }>();
  const snap = useSnapshot();
  const chain = snap.chains.find((c) => c.id === chainId);
  const link = chain?.links.find((l) => l.id === linkId);
  if (!chain || !link) return null;
  const n = insightsOf(snap, chain, link);
  const peak = Math.max(...n.hours, 1);
  const caught = chain.links.filter((l) => l.parentId === link.id);
  const k = pathOf(chain).findIndex((l) => l.id === link.id);
  const tiles: [string, number | string][] = [
    ['RIFFS', n.riffs],
    ['SAVES', n.saves],
    ['SHARES', n.shares],
    ['CAUGHT IT', n.catches],
  ];
  return (
    <Screen title="Insights" kicker={`${chain.title.toUpperCase()}${k >= 0 ? ` · LINK ${String(k + 1).padStart(2, '0')}` : ''}`}>
      <View style={{ paddingHorizontal: 16, marginTop: 18, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <Dark>
          <Thumb link={link} style={{ width: 74, height: 100, borderRadius: 16, backgroundColor: darkColors.panel }} />
        </Dark>
        <View style={{ gap: 2 }}>
          <Txt style={{ fontFamily: font.black, fontSize: 48, lineHeight: 52, letterSpacing: -1.6 }}>{compactNum(n.views)}</Txt>
          <Mono>VIEWS · LAST 7 DAYS</Mono>
          <Txt style={{ marginTop: 4, fontFamily: font.semibold, fontSize: 13, color: color.smoke }}>{`People watched ${n.watched}% of it on average`}</Txt>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, marginTop: 18, flexDirection: 'row', gap: 8 }}>
          {tiles.map(([label, v]) => (
              <Glass key={label} tone="solid" radius={18} style={{ flex: 1, height: 70, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <Txt style={{ fontFamily: font.black, fontSize: 20 }}>{typeof v === 'number' ? compactNum(v) : v}</Txt>
              <Mono size={7}>{label}</Mono>
            </Glass>
          ))}
      </View>

      <Section title="Since you posted" note="VIEWS PER 2H">
        <Glass tone="solid" radius={22} style={{ height: 150, padding: 14, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
          {n.hours.map((h, i) => (
            <View key={i} style={{ flex: 1, height: '100%', justifyContent: 'flex-end' }}>
              <View style={{ height: `${Math.max(4, (h / peak) * 100)}%`, borderRadius: 6, backgroundColor: i === 0 ? color.red : color.w(0.28) }} />
            </View>
          ))}
        </Glass>
      </Section>

      <Section title="Where it was watched">
        <Group style={{ padding: 14, gap: 12 }}>
          {n.cities.map((c) => (
            <View key={c.city} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Txt style={{ fontFamily: font.bold, fontSize: 14 }}>{c.city}</Txt>
                <Mono>{`${c.share}%`}</Mono>
              </View>
              <Grow value={c.share / 100} fill={color.paper} height={6} />
            </View>
          ))}
        </Group>
      </Section>

      <Section title="Who caught it">
        <Group>
          {caught.length ? (
            caught.map((l, i) => <Row key={l.id} icon={<Avatar id={l.author} size={34} />} label={PEOPLE[l.author]?.name ?? ''} detail={`${PEOPLE[l.author]?.city} · ${l.duration.toFixed(1)}s`} last={i === caught.length - 1} />)
          ) : (
            <Row label="Nobody yet" detail="Pass it to a friend so the chain keeps moving" last />
          )}
        </Group>
      </Section>
    </Screen>
  );
}
