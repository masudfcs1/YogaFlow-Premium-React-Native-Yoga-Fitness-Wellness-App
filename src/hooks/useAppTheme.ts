import { useColorScheme } from 'react-native';
import { useAppSelector } from './useAppStore';
import { DarkTheme, LightTheme, type AppTheme } from '@/theme/themes';

export function useAppTheme(): AppTheme {
  const pref = useAppSelector((s) => s.app.themePreference);
  const system = useColorScheme();
  if (pref === 'dark') return DarkTheme;
  if (pref === 'light') return LightTheme;
  return system === 'dark' ? DarkTheme : LightTheme;
}
