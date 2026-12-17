import { darkColors } from '@/theme/tokens';
import { router } from 'expo-router';
import { View } from 'react-native';

import { IconFilm, IconTrash } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Screen } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { linkById, pad2, useSnapshot } from '@/data/store';
import { extras, useExtras } from '@/lib/extras';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 60 ? `${m}M AGO` : `${Math.round(m / 60)}H AGO`;
};

/** Links you recorded but did not post yet. */
export default function Drafts() {
  const color = useColors();
  const ex = useExtras();
  const snap = useSnapshot();
  return (
    <Screen title="Drafts" kicker="SAVED ON THIS PHONE">
      <View style={{ padding: 16 }}>
        {ex.drafts.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 60, gap: 10 }}>
            <IconFilm size={30} c={color.smoke} />
            <Txt style={{ fontFamily: font.black, fontSize: 20 }}>No drafts</Txt>
            <Txt v="body">On the camera, tap Save draft to finish later.</Txt>
          </View>
        ) : (
          <Group>
            {ex.drafts.map((d, i) => {
              const c = snap.chains.find((x) => x.id === d.chainId);
              const parent = c ? linkById(c, d.parentId) : undefined;
              const pos = c ? c.cut.indexOf(d.parentId) + 2 : 0;
              return (
                <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderBottomWidth: i === ex.drafts.length - 1 ? 0 : 1, borderBottomColor: color.w(0.06) }}>
                  <Dark>
<View style={{ width: 54, height: 72, borderRadius: 12, overflow: 'hidden', backgroundColor: darkColors.panel }}>
                    {parent ? <Thumb link={parent} style={{ position: 'absolute', inset: 0, opacity: 0.6 }} /> : null}
                    <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
                      <Mono size={8} c={darkColors.paper}>{`${d.seconds.toFixed(1)}S`}</Mono>
                    </View>
                  </View>
</Dark>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt numberOfLines={1} style={{ fontFamily: font.black, fontSize: 15 }}>{c?.title ?? 'Chain'}</Txt>
                    <Txt numberOfLines={1} style={{ fontFamily: font.regular, fontSize: 13, color: color.ash }}>{d.caption || 'No caption'}</Txt>
                    <Mono size={8}>{`LINK ${pad2(Math.max(pos, 1))} · ${ago(d.at)}`}</Mono>
                  </View>
                  <Press accessibilityRole="button" accessibilityLabel="Delete draft" onPress={() => extras.dropDraft(d.id)} style={{ padding: 8 }}>
                    <IconTrash size={18} c={color.smoke} />
                  </Press>
                  <Press
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/camera', params: { chainId: d.chainId, parentId: d.parentId, draft: d.id } })}
                    style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.red, justifyContent: 'center' }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.onRed }}>Finish</Txt>
                  </Press>
                </View>
              );
            })}
          </Group>
        )}
      </View>
    </Screen>
  );
}
