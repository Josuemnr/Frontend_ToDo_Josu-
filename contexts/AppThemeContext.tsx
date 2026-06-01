import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ThemeCtx {
  isDark: boolean;
  toggleTheme: () => void;
}

const AppThemeContext = createContext<ThemeCtx>({
  isDark: false,
  toggleTheme: () => {},
});

const STORAGE_KEY = '@app_theme';

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === 'dark') setIsDark(true);
    });
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <AppThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </AppThemeContext.Provider>
  );
}

export const useAppTheme = () => useContext(AppThemeContext);

// Paleta dark (neon)
export const DARK = {
  bg: '#090F1A',
  card: '#0F1E2F',
  cardAlt: '#111D2E',
  border: '#1B3550',
  text: '#FFFFFF',
  textMuted: '#7BA3C4',
  accent: '#00D4FF',
  accentDim: '#00B4D8',
  error: '#FF4D6D',
  separator: '#1B3550',
  tabBar: '#0A1628',
} as const;

// Paleta light (actual)
export const LIGHT = {
  bg: '#F9FAFB',
  card: '#FFFFFF',
  cardAlt: '#FFFFFF',
  border: '#D1D5DB',
  text: '#1F2937',
  textMuted: '#9CA3AF',
  accent: '#2563EB',
  accentDim: '#3B82F6',
  error: '#EF4444',
  separator: '#E5E7EB',
  tabBar: '#FFFFFF',
} as const;
