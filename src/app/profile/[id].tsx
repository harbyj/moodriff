import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassButton } from '@/components/Glass';
import { IconBack, IconMore } from '@/components/Icons';
import { ProfileView } from '@/components/Profile';
import { PEOPLE } from '@/data/mock';
import { toast } from '@/lib/ui';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

export default function Profile() {
  const color = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  if (!PEOPLE[id]) return null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.ink }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <ProfileView
        id={id}
        left={
          <GlassButton label="Back" onPress={() => router.back()}>
            <IconBack c={color.paper} />
          </GlassButton>
        }
        right={
          <GlassButton label="More" onPress={() => toast('Block, report and share live here')}>
            <IconMore c={color.paper} />
          </GlassButton>
        }
      />
    </ScrollView>
  );
}
