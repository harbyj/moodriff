import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Toast } from '@/components/Toast';
import { MoodRiffProvider } from '@/data/store';
import { useColors } from '@/theme/colors';

SplashScreen.preventAutoHideAsync().catch(() => {});
ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});


export default function RootLayout() {
  const color = useColors();
  const [loaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);
  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.ink }}>
      <SafeAreaProvider>
        <MoodRiffProvider>
          <Themed>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.ink }, animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="first-open" options={{ animation: 'fade' }} />
              <Stack.Screen name="takes" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="camera" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
              <Stack.Screen name="pass" options={{ animation: 'slide_from_right', gestureEnabled: false }} />
              <Stack.Screen name="start" options={{ presentation: 'modal' }} />
              <Stack.Screen name="daily" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="wrapped" options={{ animation: 'fade' }} />
              <Stack.Screen name="chat/[id]" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="profile/[id]" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
              <Stack.Screen name="invite/[id]" options={{ presentation: 'modal' }} />
              <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="edit-profile" options={{ presentation: 'modal' }} />
              <Stack.Screen name="manage/[id]" options={{ presentation: 'modal' }} />
              <Stack.Screen name="elsewhere" options={{ animation: 'fade_from_bottom' }} />
              <Stack.Screen name="moment" options={{ animation: 'fade_from_bottom' }} />
              <Stack.Screen name="now" options={{ animation: 'fade_from_bottom' }} />
              <Stack.Screen name="comments" options={{ presentation: 'transparentModal', animation: 'slide_from_bottom', contentStyle: { backgroundColor: 'transparent' } }} />
            </Stack>
            <Toast />
          </Themed>
        </MoodRiffProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Navigation colours and status bar follow the app's light or dark setting. */
function Themed({ children }: { children: ReactNode }) {
  const c = useColors();
  const base = c.dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.ink, card: c.ink, text: c.paper, primary: c.red, border: c.hairline } };
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: c.ink }}>{children}</View>
    </ThemeProvider>
  );
}

export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';
