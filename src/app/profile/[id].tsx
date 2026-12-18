import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassButton } from '@/components/Glass';
import { IconBack, IconEyeOff, IconFlag, IconLinkCopy, IconLock, IconMore, IconShare } from '@/components/Icons';
import { ProfileView } from '@/components/Profile';
import { Sheet, SheetRow } from '@/components/Sheet';
import { PEOPLE } from '@/data/mock';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { useColors } from '@/theme/colors';

export default function Profile() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const ex = useExtras();
  const [menu, setMenu] = useState(false);
  const p = PEOPLE[id];
  if (!p) return null;
  const blocked = ex.blocked.includes(id);
  const url = `https://moodriff.app/@${p.handle}`;
  return (
    <>
      <ScrollView style={{ flex: 1, backgroundColor: color.ink }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <ProfileView
          id={id}
          left={
            <GlassButton label="Back" onPress={() => router.back()}>
              <IconBack c={color.paper} />
            </GlassButton>
          }
          right={
            <GlassButton label="More" onPress={() => setMenu(true)}>
              <IconMore c={color.paper} />
            </GlassButton>
          }
        />
      </ScrollView>
      <Sheet visible={menu} onClose={() => setMenu(false)} title={`@${p.handle}`.toUpperCase()}>
        <SheetRow
          icon={<IconShare size={20} c={color.paper} />}
          label="Share profile"
          onPress={() => {
            setMenu(false);
            Share.share({ message: `${p.name} on moodriff: ${url}` });
          }}
        />
        <SheetRow
          icon={<IconLinkCopy size={20} c={color.paper} />}
          label="Copy profile link"
          onPress={() => {
            Clipboard.setStringAsync(url).catch(() => {});
            setMenu(false);
            toast('Link copied');
          }}
        />
        <SheetRow
          icon={<IconEyeOff size={20} c={color.paper} />}
          label={`Mute ${p.name}`}
          detail="Their chains stop showing in For you. They won’t know"
          onPress={() => {
            setMenu(false);
            toast(`Muted ${p.name}`);
          }}
        />
        <SheetRow
          icon={<IconLock size={20} c={color.paper} />}
          label={blocked ? `Unblock ${p.name}` : `Block ${p.name}`}
          detail={blocked ? 'You’ll see their chains and links again' : 'They can’t pass to you, message you or see your links'}
          onPress={() => {
            extras.block(id, !blocked);
            setMenu(false);
            toast(blocked ? `Unblocked ${p.name}` : `Blocked ${p.name}`);
          }}
        />
        <SheetRow
          icon={<IconFlag size={20} c={color.blush} />}
          label="Report account"
          detail="Impersonation, spam, harassment and more"
          danger
          onPress={() => {
            setMenu(false);
            router.push({ pathname: '/report', params: { kind: 'person', id } });
          }}
        />
      </Sheet>
    </>
  );
}
