import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * Hook to detect system color scheme.
 * Returns 'light' or 'dark' based on system preference.
 * Can be overridden by user preference via useThemeStore.
 */
export function useColorScheme(): 'light' | 'dark' {
  return useRNColorScheme() ?? 'light';
}
