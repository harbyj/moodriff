import { darkColors } from '@/theme/tokens';
import { router } from 'expo-router';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { IconBookmark } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Screen } from '@/components/Screen';
import { Thumb } from '@/components/Thumb';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { pathOf, useSnapshot } from '@/data/store';
import { extras, useExtras } from '@/lib/extras';
import { uiStore } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

/** Chains you saved with the bookmark on Watch. Only you can see this. */
export default function Saved() {
  const color = useColors();
  const ex = useExtras();
  const snap = useSnapshot();
  const list = snap.chains.filter((c) => ex.saved[c.id]);
  return (
    <Screen title="Saved" kicker="ONLY YOU SEE THIS">
      {list.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 80, gap: 10, paddingHorizontal: 40 }}>
          <IconBookmark size={30} c={color.smoke} />
          <Txt style={{ fontFamily: font.black, fontSize: 20 }}>Nothing saved yet</Txt>
          <Txt v="body" style={{ textAlign: 'center' }}>Tap Save on any chain in Watch to keep it here.</Txt>
        </View>
      ) : (
        <View style={{ padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {list.map((c) => {
            const path = pathOf(c);
            const l = path[path.length - 1];
            return (
              <Dark>
<Press
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.title}
                onPress={() => {
                  uiStore.focusChain(c.id);
                  router.navigate('/');
                }}
                onLongPress={() => extras.toggleSave(c.id)}
                scaleTo={0.98}
                style={{ width: '48.5%', height: 250, borderRadius: 22, overflow: 'hidden', backgroundColor: darkColors.panel }}>
                {l ? <Thumb link={l} style={{ position: 'absolute', inset: 0 }} /> : null}
                <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.9)']} locations={[0.4, 1]} style={{ position: 'absolute', inset: 0 }} />
                <Press accessibilityRole="button" accessibilityLabel="Remove from Saved" onPress={() => extras.toggleSave(c.id)} style={{ position: 'absolute', right: 10, top: 10 }}>
                  <IconBookmark size={22} c={darkColors.paper} fill={darkColors.paper} />
                </Press>
                <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, gap: 4 }}>
                  <Txt numberOfLines={2} style={{ fontFamily: font.black, fontSize: 16, lineHeight: 18 }}>{c.title}</Txt>
                  <Mono size={8} c={darkColors.ash}>{`${PEOPLE[c.starter]?.name} · ${path.length}/${c.length}`}</Mono>
                </View>
              </Press>
</Dark>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
