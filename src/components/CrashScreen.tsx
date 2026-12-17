import { ScrollView, Text, View } from 'react-native';

/** Shows the error on screen instead of a blank crash, so it can be reported. */
export function CrashScreen({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#151419', paddingTop: 70, paddingHorizontal: 20 }}>
      <Text style={{ color: '#FF245C', fontSize: 22, fontWeight: '800' }}>Something broke</Text>
      <Text style={{ color: '#B4B3BA', marginTop: 6 }}>Screenshot this and send it over.</Text>
      <ScrollView style={{ marginTop: 16 }}>
        <Text selectable style={{ color: '#F7F7F8', fontSize: 14, fontWeight: '700' }}>{String(error?.message ?? error)}</Text>
        <Text selectable style={{ color: '#8C8B93', fontSize: 11, marginTop: 12 }}>{String(error?.stack ?? '').slice(0, 2500)}</Text>
      </ScrollView>
      <Text onPress={retry} style={{ color: '#F7F7F8', fontSize: 16, fontWeight: '700', paddingVertical: 24 }}>Try again</Text>
    </View>
  );
}
