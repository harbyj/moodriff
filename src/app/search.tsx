import { router } from 'expo-router';
import { Swap } from '@/components/Motion';
import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { RoundButton } from '@/components/Buttons';
import { Glass, Segmented } from '@/components/Glass';
import { IconClock, IconClose, IconGlobe, IconSearch, IconSpark } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Row } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pathOf, useRepo, useSnapshot } from '@/data/store';
import type { Chain } from '@/data/types';
import { localTime } from '@/lib/cities';
import { extras, useExtras } from '@/lib/extras';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Verified } from '@/components/Verified';

type Tab = 'top' | 'people' | 'chains' | 'cities';
const TRENDING = ['red cup', 'endless movie', 'sunset', 'one word', 'Seoul', 'morning'];

/** Search people, chains, cities and prompts. */
export default function Search() {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const snap = useSnapshot();
  const repo = useRepo();
  const ex = useExtras();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<Tab>('top');
  const t = q.trim().toLowerCase();

  const people = useMemo(
    () => Object.values(PEOPLE).filter((p) => p.id !== 'you' && (!t || `${p.name} ${p.handle} ${p.city} ${p.bio}`.toLowerCase().includes(t))),
    [t],
  );
  const chains = useMemo(() => snap.chains.filter((c) => !t || `${c.title} ${c.invitation} ${c.mood} ${c.vibes?.join(' ')}`.toLowerCase().includes(t) || c.links.some((l) => PEOPLE[l.author]?.city.toLowerCase().includes(t))), [snap.chains, t]);
  const cities = useMemo(() => {
    const all = [...new Set(Object.values(PEOPLE).map((p) => p.city))];
    return all.filter((c) => !t || c.toLowerCase().includes(t));
  }, [t]);

  const watch = (c: Chain) => {
    extras.search(q);
    uiStore.setVia(c.id, undefined);
    uiStore.focusChain(c.id);
    router.navigate('/');
  };

  const chainRow = (c: Chain) => {
    const path = pathOf(c);
    return (
      <Press key={c.id} accessibilityRole="button" accessibilityLabel={c.title} onPress={() => watch(c)} scaleTo={0.985} style={{ flexDirection: 'row', gap: 12, padding: 10, alignItems: 'center' }}>
        <View style={{ width: 54, height: 72, borderRadius: 12, overflow: 'hidden', backgroundColor: color.panel }}>{path[0] ? <Thumb link={path[path.length - 1]} style={{ position: 'absolute', inset: 0 }} /> : null}</View>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 15, lineHeight: 19 }}>{c.title}</Txt>
          <Mono size={8}>{`${PEOPLE[c.starter]?.name} · ${path.length} OF ${c.length} · ${c.mood}${c.closed ? ' · CLOSED' : ''}`}</Mono>
        </View>
      </Press>
    );
  };
  const personRow = (id: string) => {
    const p = PEOPLE[id];
    const f = !!snap.follows[id];
    return (
      <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }}>
        <Press accessibilityRole="link" hapticOn={null} onPress={() => router.push({ pathname: '/profile/[id]', params: { id } })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar id={id} size={46} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 15 }}>{p.name}</Txt><Verified id={id} size={14} /></View>
            <Mono size={8}>{`@${p.handle} · ${p.city} · ${localTime(p.city, Date.now())}`}</Mono>
          </View>
        </Press>
        <Press accessibilityRole="button" onPress={() => repo.toggleFollowPerson(id)} style={{ height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: f ? color.w(0.08) : color.paper, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: f ? color.ash : color.ink }}>{f ? 'Following' : 'Follow'}</Txt>
        </Press>
      </View>
    );
  };
  const cityRow = (city: string) => {
    const who = Object.values(PEOPLE).filter((p) => p.city === city && p.id !== 'you');
    const n = snap.chains.filter((c) => c.links.some((l) => PEOPLE[l.author]?.city === city)).length;
    return (
      <Row
        key={city}
        icon={<IconGlobe c={color.paper} size={18} />}
        label={city}
        detail={`${localTime(city, Date.now())} now · ${n} chain${n === 1 ? '' : 's'} passed through · ${who.map((p) => p.name).join(', ') || 'no one yet'}`}
        onPress={() => setQ(city)}
      />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink, paddingTop: insets.top + 4 }}>
      <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <RoundButton onPress={() => router.back()} />
        <Glass tone="solid" radius={22} style={{ flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 }}>
          <IconSearch size={18} c={color.smoke} />
          <TextInput
            autoFocus
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => extras.search(q)}
            returnKeyType="search"
            placeholder="Chains, people, cities"
            placeholderTextColor={color.smoke}
            style={[{ flex: 1, color: color.paper, fontFamily: font.semibold, fontSize: 15, height: 44 }, { outlineStyle: 'none' } as object]}
          />
          {q ? (
            <Press accessibilityLabel="Clear" onPress={() => setQ('')}>
              <IconClose size={16} c={color.smoke} />
            </Press>
          ) : null}
        </Glass>
      </View>
      <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
        <Segmented
          stretch
          tone="solid"
          height={38}
          items={[
            { key: 'top', label: 'Top' },
            { key: 'people', label: 'People' },
            { key: 'chains', label: 'Chains' },
            { key: 'cities', label: 'Cities' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}>
        <Swap k={tab} style={{ gap: 18 }}>
        {!t && tab === 'top' ? (
          <>
            {ex.recent.length ? (
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
                  <Mono size={9}>RECENT</Mono>
                  <Press accessibilityRole="button" onPress={extras.clearRecent}>
                    <Mono size={9} c={color.ash}>CLEAR</Mono>
                  </Press>
                </View>
                <Group>
                  {ex.recent.map((r, i) => (
                    <Row key={r} icon={<IconClock c={color.ash} />} label={r} last={i === ex.recent.length - 1} onPress={() => setQ(r)} />
                  ))}
                </Group>
              </View>
            ) : null}
            <View style={{ gap: 8 }}>
              <Mono size={9} style={{ paddingHorizontal: 4 }}>TRENDING NOW</Mono>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {TRENDING.map((r) => (
                  <Press key={r} accessibilityRole="button" onPress={() => setQ(r)} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: color.w(0.08), flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <IconSpark size={14} c={color.ash} />
                    <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.ash }}>{r}</Txt>
                  </Press>
                ))}
              </View>
            </View>
          </>
        ) : null}

        {(tab === 'top' || tab === 'chains') && chains.length ? (
          <View style={{ gap: 8 }}>
            <Mono size={9} style={{ paddingHorizontal: 4 }}>{`CHAINS · ${chains.length}`}</Mono>
            <Group>{(tab === 'top' ? chains.slice(0, 3) : chains).map(chainRow)}</Group>
          </View>
        ) : null}
        {(tab === 'top' || tab === 'people') && people.length ? (
          <View style={{ gap: 8 }}>
            <Mono size={9} style={{ paddingHorizontal: 4 }}>{`PEOPLE · ${people.length}`}</Mono>
            <Group>{(tab === 'top' ? people.slice(0, 4) : people).map((p) => personRow(p.id))}</Group>
          </View>
        ) : null}
        {(tab === 'top' && t) || tab === 'cities' ? (
          cities.length ? (
            <View style={{ gap: 8 }}>
              <Mono size={9} style={{ paddingHorizontal: 4 }}>{`CITIES · ${cities.length}`}</Mono>
              <Group>{cities.map(cityRow)}</Group>
            </View>
          ) : null
        ) : null}
        {t && !chains.length && !people.length && !cities.length ? (
          <View style={{ alignItems: 'center', paddingTop: 40, gap: 8 }}>
            <Txt style={{ fontFamily: font.black, fontSize: 20 }}>{`Nothing for “${q}”`}</Txt>
            <Txt v="body">Start a chain with it instead.</Txt>
            <Press accessibilityRole="button" onPress={() => router.push('/start')} style={{ marginTop: 8, height: 44, paddingHorizontal: 20, borderRadius: 22, backgroundColor: color.red, justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.black, fontSize: 15, color: color.onRed }}>Start a chain</Txt>
            </Press>
          </View>
        ) : null}
        </Swap>
      </ScrollView>
    </View>
  );
}
