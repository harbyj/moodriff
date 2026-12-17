import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, RoundButton } from '@/components/Buttons';
import { IconPlus } from '@/components/Icons';
import { PhotoTile } from '@/components/PhotoTile';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { pad2, useRepo, useSnapshot } from '@/data/store';
import { color, font } from '@/theme/tokens';

/** Today's collection: one prompt, everyone's photo, a grid and a montage. */
export default function Daily() {
  const { collection } = useSnapshot();
  const repo = useRepo();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'grid' | 'montage'>('grid');
  const [left, setLeft] = useState(Math.max(0, Math.floor((collection.closesAt - Date.now()) / 1000)));
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const mine = collection.photos.find((p) => p.author === 'you');
  const d = new Date();
  const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase().replace(',', '');

  const add = async () => {
    const pick = async (camera: boolean) => {
      const res = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [3, 4] })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [3, 4] });
      if (!res.canceled && res.assets[0]) repo.addPhoto(res.assets[0].uri, collection.prompt);
    };
    Alert.alert('Add your photo', 'Something red on your street', [
      { text: 'Take a photo', onPress: () => pick(true).catch(() => pick(false)) },
      { text: 'Choose from library', onPress: () => pick(false) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: 120 }}>
        <View style={{ marginLeft: -8, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton onPress={() => router.back()} />
          <Mono c={color.ash}>{`DAILY · ${day}`}</Mono>
        </View>
        <Mono c={color.blush} style={{ marginTop: 14 }}>TODAY'S COLLECTION</Mono>
        <Txt style={{ marginTop: 6, fontFamily: font.heavy, fontSize: 32, lineHeight: 34, letterSpacing: -1 }}>{collection.prompt}</Txt>
        <Mono size={9} style={{ marginTop: 8 }}>
          {`${collection.total.toLocaleString('en-US')} PHOTOS · ${collection.cities} CITIES · CLOSES IN ${pad2(Math.floor(left / 3600))}:${pad2(Math.floor((left % 3600) / 60))}:${pad2(left % 60)}`}
        </Mono>

        <View style={{ marginTop: 18, height: 40, padding: 3, borderRadius: 12, backgroundColor: color.panel, flexDirection: 'row', gap: 3 }}>
          {(['grid', 'montage'] as const).map((k) => (
            <Press key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={{ flex: 1, borderRadius: 9, backgroundColor: tab === k ? color.paper : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontFamily: font.bold, fontSize: 13, color: tab === k ? color.ink : color.ash }}>{k === 'grid' ? 'Grid' : 'Montage'}</Txt>
            </Press>
          ))}
        </View>

        {tab === 'grid' ? (
          <Animated.View entering={FadeIn.duration(180)} style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {!mine ? (
              <Press accessibilityRole="button" accessibilityLabel="Add your photo" hapticOn="thud" onPress={add} style={[styles.tile, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red, alignItems: 'center', justifyContent: 'center', gap: 4 }]}>
                <IconPlus size={20} c={color.blush} w={2.2} />
                <Txt style={{ fontFamily: font.bold, fontSize: 11, color: color.blush }}>Yours</Txt>
              </Press>
            ) : null}
            {collection.photos.map((p, k) => (
              <Animated.View key={p.id} entering={k === 0 && p.author === 'you' ? ZoomIn.springify() : undefined} style={[styles.tile, { overflow: 'hidden' }, p.author === 'you' && { borderWidth: 2, borderColor: color.red }]}>
                <PhotoTile photo={p} variant={k} />
                <Txt style={styles.city}>{p.author === 'you' ? 'YOU · LISBON' : p.city.toUpperCase()}</Txt>
              </Animated.View>
            ))}
          </Animated.View>
        ) : (
          <Montage />
        )}
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 12 }}>
        {mine ? <Button tone="outline" label="You’re in today. Watch the montage" onPress={() => setTab('montage')} /> : <Button label="Add your photo" onPress={add} />}
      </View>
    </View>
  );
}

function Montage() {
  const { collection } = useSnapshot();
  const photos = collection.photos;
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((k) => (k + 1) % photos.length), 620);
    return () => clearInterval(t);
  }, [photos.length]);
  const zoom = useSharedValue(1);
  useEffect(() => {
    zoom.value = 1;
    zoom.value = withTiming(1.08, { duration: 620 });
  }, [i, zoom]);
  const z = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value }] }));
  const p = photos[i];
  return (
    <Animated.View entering={FadeIn.duration(180)} style={{ marginTop: 12, height: 440, borderRadius: 14, overflow: 'hidden', backgroundColor: '#2B2630' }}>
      <Animated.View key={p.id} entering={FadeIn.duration(90)} exiting={FadeOut.duration(90)} style={[StyleSheet.absoluteFill, z]}>
        <PhotoTile photo={p} variant={i} />
      </Animated.View>
      <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.95)']} locations={[0, 0.8]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 }} />
      <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, gap: 8 }}>
        <Txt style={{ fontFamily: font.heavy, fontSize: 28, letterSpacing: -0.8 }}>{p.author === 'you' ? 'You' : p.city}</Txt>
        <Mono c={color.ash} size={9}>{`${p.caption} · MONTAGE · UPDATES HOURLY`}</Mono>
        <View style={{ height: 14, flexDirection: 'row', gap: 2 }}>
          {photos.map((q, k) => (
            <View key={q.id} style={{ flex: 1, borderRadius: 2, backgroundColor: q.author === 'you' ? color.red : q.tone, opacity: k === i ? 1 : 0.45, borderWidth: k === i ? 1 : 0, borderColor: color.paper }} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { width: '31.9%', aspectRatio: 3 / 4, borderRadius: 8 },
  city: { position: 'absolute', left: 6, bottom: 5, fontFamily: font.mono, fontSize: 8, letterSpacing: 0.6, color: color.paper },
});
