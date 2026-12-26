import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import '../global.css';
import { BrandMark } from '@/components/common/BrandLogo';
import { ErrorBoundary } from '@/components/common/CommonUI';
import { useAppTheme } from '@/hooks/useAppTheme';
import { hydrateStoreAsync, store } from '@/store';

void SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnReconnect: true,
    },
  },
});

const NavigationShell: React.FC = () => {
  const theme = useAppTheme();

  React.useEffect(() => {
    void hydrateStoreAsync();
  }, []);

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="workout/[id]" />
        <Stack.Screen name="player/[id]" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="instructors/[id]" />
        <Stack.Screen name="poses/index" />
        <Stack.Screen name="routine-builder/index" />
        <Stack.Screen name="routine-builder/edit" />
        <Stack.Screen name="ai-coach" />
        <Stack.Screen name="wellness" />
        <Stack.Screen name="challenges" />
        <Stack.Screen name="community" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="subscriptions" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="video-studio" options={{ animation: 'fade_from_bottom' }} />
      </Stack>
    </>
  );
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  React.useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F4F7F0', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <BrandMark size={76} variant="forest" />
        <ActivityIndicator color="#163B2A" size="small" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <Provider store={store}>
            <QueryClientProvider client={queryClient}>
              <NavigationShell />
            </QueryClientProvider>
          </Provider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
