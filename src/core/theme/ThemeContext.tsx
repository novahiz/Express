import React, { createContext, useContext } from 'react';
import { Colors } from '../constants/Colors';
import { useThemeStore } from '../store/use-theme-store';
import { useColorScheme } from '../hooks/use-color-scheme';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  colors: typeof Colors.light;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const storeChoice = useThemeStore((state) => state.themeChoice);
  const setThemeChoice = useThemeStore((state) => state.setThemeChoice);

  // Use store choice if set, otherwise follow system
  const theme: Theme = storeChoice ?? systemScheme;
  const isDark = theme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;

  const setTheme = (t: Theme) => {
    setThemeChoice(t);
  };

  const toggleTheme = () => {
    setThemeChoice(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, colors, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
