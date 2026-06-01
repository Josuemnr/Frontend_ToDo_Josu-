import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppTheme, DARK } from '@/contexts/AppThemeContext';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { isDark } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark ? DARK.accent : Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: isDark ? '#4A6FA5' : undefined,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: isDark
          ? { backgroundColor: DARK.tabBar, borderTopColor: DARK.border, borderTopWidth: 1 }
          : undefined,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tareas',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Buscar',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="magnifyingglass" color={color} />,
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
