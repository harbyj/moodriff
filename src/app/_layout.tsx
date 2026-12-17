import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Toast } from '@/components/Toast';
import { MoodRiffProvider } from '@/data/store';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});
ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: color.ink, card: color.ink, text: color.paper, primary: color.red, border: color.hairline },
};

export default function RootLayout() {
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
          <ThemeProvider value={theme}>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.ink }, animation: 'slide_from_right', animationDuration: 320, gestureEnabled: true, fullScreenGestureEnabled: true }}>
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
          </ThemeProvider>
        </MoodRiffProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';
