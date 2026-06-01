import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { onAuthChange } from '@/services/auth/authService';
import { AppThemeProvider } from '@/contexts/AppThemeContext';
import '@/global.css';
import '@/services/auth/firebase';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const [status, setStatus] = useState<'loading' | 'logged-in' | 'logged-out'>('loading');

  useEffect(() => {
    const unsubscribe = onAuthChange((firebaseUser) => {
      setStatus(firebaseUser ? 'logged-in' : 'logged-out');
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (status === 'loading') return;
    const inLogin = segments[0] === 'login';
    if (status === 'logged-out' && !inLogin) {
      router.replace('/login' as any);
    } else if (status === 'logged-in' && inLogin) {
      router.replace('/(tabs)' as any);
    }
  }, [status, segments]);

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <AppThemeProvider>
      <GluestackUIProvider mode="light">
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            <Stack.Protected guard={__DEV__}>
              <Stack.Screen name="storybook" options={{ headerShown: false }} />
            </Stack.Protected>
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </GluestackUIProvider>
    </AppThemeProvider>
  );
}
