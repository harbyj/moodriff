import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Seam } from '@/components/Brand';
import { Button } from '@/components/Buttons';
import { IconCut, IconLock, IconQR, IconTrash, IconUsers } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Pills, Row, Screen, Section, ToggleRow } from '@/components/Screen';
import { Sheet, SheetRow } from '@/components/Sheet';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { childrenOf, pad2, useChain, useRepo } from '@/data/store';
import type { Link } from '@/data/types';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** The starter's controls: open or close, who can join, remix rules, The Cut, removing links. */
export default function Manage() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const chain = useChain(id);
  const repo = useRepo();
  const [sel, setSel] = useState<Link | null>(null);
  const [sureDelete, setSureDelete] = useState(false);
  if (!chain) return null;
  const cut = chain.cut.map((x) => chain.links.find((l) => l.id === x)!).filter(Boolean);
  const others = chain.links.filter((l) => !chain.cut.includes(l.id));
  const crew = new Set(chain.links.map((l) => l.author));

  return (
    <Screen title={chain.title} kicker="MANAGE YOUR CHAIN">
      <View style={{ paddingHorizontal: 20, marginTop: 10, flexDirection: 'row', gap: 16 }}>
        <Stat n={chain.links.length} label="LINKS" />
        <Stat n={crew.size} label="PEOPLE" />
        <Stat n={new Set(chain.links.map((l) => PEOPLE[l.author]?.city)).size} label="CITIES" />
        <Stat n={others.length} label="OTHER TAKES" />
      </View>

      <Section title="The Cut" note="TAP A LINK TO CHANGE IT">
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', rowGap: 10 }}>
          {cut.map((l, i) => (
            <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              {i > 0 ? <Seam h={16} stroke={color.t(0.5)} /> : null}
              <Press accessibilityRole="button" accessibilityLabel={`Link ${i + 1} by ${PEOPLE[l.author]?.name}`} onPress={() => setSel(l)} style={{ width: 54, height: 76, borderRadius: 12, overflow: 'hidden', backgroundColor: color.panel }}>
                <Thumb link={l} style={{ position: 'absolute', inset: 0 }} />
                <Mono size={7} c={color.paper} style={{ position: 'absolute', left: 5, top: 5 }}>{pad2(i + 1)}</Mono>
              </Press>
            </View>
          ))}
          {cut.length < chain.length ? (
            <>
              <Seam h={16} stroke={color.t(0.5)} />
              <View style={{ width: 54, height: 76, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: chain.closed ? color.rule : color.red, alignItems: 'center', justifyContent: 'center' }}>
                <Mono size={8} c={chain.closed ? color.dim : color.red}>{chain.closed ? 'SHUT' : pad2(cut.length + 1)}</Mono>
              </View>
            </>
          ) : null}
        </View>
        {others.length ? (
          <>
            <Mono size={9} style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>OTHER TAKES · PUT ONE IN THE CUT</Mono>
            <Group>
              {others.map((l, i) => {
                const parentIdx = chain.cut.indexOf(l.parentId ?? '');
                return (
                  <Row
                    key={l.id}
                    icon={<Avatar id={l.author} size={36} />}
                    label={`${PEOPLE[l.author]?.name} · ${PEOPLE[l.author]?.city}`}
                    detail={parentIdx >= 0 ? `Alt take for link ${pad2(parentIdx + 2)}` : 'Follows another take'}
                    last={i === others.length - 1}
                    onPress={() => setSel(l)}
                  />
                );
              })}
            </Group>
          </>
        ) : null}
      </Section>

      <Section title="Who can add">
        <Group>
          <ToggleRow
            icon={<IconLock size={18} c={color.paper} />}
            label="Closed to new links"
            detail={chain.closed ? 'No one can catch. Watching still works.' : 'Open slot shows in Join in and Discover'}
            on={!!chain.closed}
            onChange={(v) => {
              repo.updateChain(chain.id, { closed: v });
              toast(v ? 'Chain closed. It stays watchable' : 'Chain open again');
            }}
          />
          <Row icon={<IconUsers size={18} c={color.paper} />} label="Who can catch" last right={<View />} />
        </Group>
        <View style={{ marginTop: 10 }}>
          <Pills
            items={[
              { key: 'friends', label: 'Friends I pass to' },
              { key: 'anyone', label: 'Anyone' },
            ]}
            value={chain.who}
            onChange={(v) => repo.updateChain(chain.id, { who: v })}
          />
        </View>
        <Mono size={9} style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>OTHER TAKES (FORKS)</Mono>
        <Pills
          items={[
            { key: 'anyone', label: 'Anyone can fork' },
            { key: 'followers', label: 'Followers' },
            { key: 'nobody', label: 'Only The Cut' },
          ]}
          value={chain.remix ?? 'anyone'}
          onChange={(v) => repo.updateChain(chain.id, { remix: v })}
        />
        <Mono size={9} style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>{`LENGTH · ${chain.length} LINKS`}</Mono>
        <Pills
          items={[4, 6, 8, 10, 12].filter((n) => n >= cut.length).map((n) => ({ key: String(n), label: String(n) }))}
          value={String(chain.length)}
          onChange={(v) => repo.updateChain(chain.id, { length: Number(v) })}
        />
      </Section>

      <Section title="Invite">
        <Group>
          <Row icon={<IconQR size={18} c={color.paper} />} label="Invite link and QR code" detail="Opens straight on the open slot" onPress={() => router.push({ pathname: '/invite/[id]', params: { id: chain.id } })} last />
        </Group>
      </Section>

      <View style={{ paddingHorizontal: 16, marginTop: 26, gap: 10 }}>
        <Button tone="outline" label="Watch it" onPress={() => router.navigate('/')} />
        <Button
          tone="outline"
          label={sureDelete ? 'Tap again to delete the whole chain' : 'Delete chain'}
          onPress={() => {
            if (!sureDelete) {
              setSureDelete(true);
              return;
            }
            repo.deleteChain(chain.id);
            toast('Chain deleted');
            router.dismissAll();
            router.navigate('/');
          }}
        />
      </View>

      <Sheet visible={!!sel} onClose={() => setSel(null)} title={sel ? `${PEOPLE[sel.author]?.name?.toUpperCase()} · ${PEOPLE[sel.author]?.city?.toUpperCase()}` : ''}>
        {sel && !chain.cut.includes(sel.id) ? (
          <SheetRow
            icon={<IconCut size={20} c={color.paper} />}
            label="Put in The Cut"
            detail="Everyone watches this take by default from now on"
            onPress={() => {
              repo.pickForCut(chain.id, sel.id);
              setSel(null);
              toast('The Cut updated');
            }}
          />
        ) : null}
        {sel && chain.cut.includes(sel.id) && childrenOf(chain, sel.parentId).length > 1 ? (
          <SheetRow icon={<IconCut size={20} c={color.paper} />} label="In The Cut" detail="Pick an other take below to swap it" disabled onPress={() => {}} />
        ) : null}
        <SheetRow
          icon={<IconTrash size={20} c={color.blush} />}
          danger
          label="Remove this link"
          detail="Takes that follow only this link go too. The maker is told kindly."
          disabled={sel?.parentId === null}
          onPress={() => {
            if (sel) repo.removeLink(chain.id, sel.id);
            setSel(null);
            toast('Link removed');
          }}
        />
      </Sheet>
    </Screen>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt style={{ fontFamily: font.black, fontSize: 24 }}>{n}</Txt>
      <Mono size={8}>{label}</Mono>
    </View>
  );
}
