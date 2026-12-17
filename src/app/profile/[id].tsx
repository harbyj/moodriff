import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoundButton } from '@/components/Buttons';
import { ProfileView } from '@/components/Profile';
import { PEOPLE } from '@/data/mock';
import { color } from '@/theme/tokens';

export default function Profile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  if (!PEOPLE[id]) return null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.ink }} contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 40 }}>
      <View style={{ marginLeft: -8, marginBottom: 12 }}>
        <RoundButton onPress={() => router.back()} />
      </View>
      <ProfileView id={id} />
    </ScrollView>
  );
}
