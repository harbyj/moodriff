import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/Appear';
import { Button, RoundButton } from '@/components/Buttons';
import { GlassChip, Segmented } from '@/components/Glass';
import { IconPlus } from '@/components/Icons';
import { PhotoTile } from '@/components/PhotoTile';
import { Press } from '@/components/Press';
import { Mono, Txt } from '@/components/Txt';
import { pad2, useRepo, useSnapshot } from '@/data/store';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** Today's collection: one prompt, everyone's photo, a grid and a montage. */
export default function Daily() {
  const color = useColors();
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
        <View style={{ marginLeft: -4, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton onPress={() => router.back()} />
          <GlassChip style={{ height: 30, borderRadius: 15 }}>
            <Mono c={color.paper}>{`DAILY · ${day}`}</Mono>
          </GlassChip>
        </View>
        <GlassChip style={{ marginTop: 14, alignSelf: 'flex-start' }}>
          <Mono c={color.paper} size={8}>TODAY’S COLLECTION · EVERYONE, ONE PROMPT</Mono>
        </GlassChip>
        <Txt style={{ marginTop: 6, fontFamily: font.black, fontSize: 34, lineHeight: 36, letterSpacing: -1.1 }}>{collection.prompt}</Txt>
        <Mono size={9} style={{ marginTop: 8 }}>
          {`${collection.total.toLocaleString('en-US')} PHOTOS · ${collection.cities} CITIES · CLOSES IN ${pad2(Math.floor(left / 3600))}:${pad2(Math.floor((left % 3600) / 60))}:${pad2(left % 60)}`}
        </Mono>

        <View style={{ marginTop: 18 }}>
          <Segmented
            stretch
            tone="solid"
            items={[
              { key: 'grid', label: 'Grid' },
              { key: 'montage', label: 'Montage' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </View>

        {tab === 'grid' ? (
          <Appear duration={180} style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {!mine ? (
              <Press accessibilityRole="button" accessibilityLabel="Add your photo" hapticOn="thud" onPress={add} style={[styles.tile, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red, alignItems: 'center', justifyContent: 'center', gap: 4 }]}>
                <IconPlus size={20} c={color.blush} w={2.2} />
                <Txt style={{ fontFamily: font.bold, fontSize: 11, color: color.blush }}>Yours</Txt>
              </Press>
            ) : null}
            {collection.photos.map((p, k) => (
              <Appear key={p.id} scale={k === 0 && p.author === 'you' ? 0.6 : 1} spring style={[styles.tile, { overflow: 'hidden' }, p.author === 'you' && { borderWidth: 2, borderColor: color.red }]}>
                <PhotoTile photo={p} variant={k} />
                <Txt style={styles.city}>{p.author === 'you' ? 'YOU · LISBON' : p.city.toUpperCase()}</Txt>
              </Appear>
            ))}
          </Appear>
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
  const color = useColors();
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
    <Appear duration={180} style={{ marginTop: 12, height: 460, borderRadius: 30, overflow: 'hidden', backgroundColor: '#2B2630' }}>
      <Animated.View key={p.id} style={[StyleSheet.absoluteFill, z]}>
        <PhotoTile photo={p} variant={i} />
      </Animated.View>
      <LinearGradient colors={['rgba(21,20,25,0)', 'rgba(21,20,25,0.95)']} locations={[0, 0.8]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 }} />
      <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, gap: 8 }}>
        <Txt style={{ fontFamily: font.black, fontSize: 30, letterSpacing: -0.9 }}>{p.author === 'you' ? 'You' : p.city}</Txt>
        <Mono c={color.ash} size={9}>{`${p.caption} · MONTAGE · UPDATES HOURLY`}</Mono>
        <View style={{ height: 14, flexDirection: 'row', gap: 2 }}>
          {photos.map((q, k) => (
            <View key={q.id} style={{ flex: 1, borderRadius: 2, backgroundColor: q.author === 'you' ? color.red : q.tone, opacity: k === i ? 1 : 0.45, borderWidth: k === i ? 1 : 0, borderColor: color.onRed }} />
          ))}
        </View>
      </View>
    </Appear>
  );
}

const styles = StyleSheet.create({
  tile: { width: '31.9%', aspectRatio: 3 / 4, borderRadius: 18 },
  city: { position: 'absolute', left: 8, bottom: 7, fontFamily: font.mono, fontSize: 8, letterSpacing: 0.6, color: color.paper },
});
