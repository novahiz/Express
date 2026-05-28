import React, { createContext, useContext } from 'react';
import { Colors } from '../constants/Colors';
import { useThemeStore } from '../store/use-theme-store';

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
  const selectedTheme = useThemeStore((state) => state.themeChoice);
  const setThemeChoice = useThemeStore((state) => state.setThemeChoice);
  
  // Dark mode disabled: always render the light theme.
  const theme: Theme = 'light';
  const isDark = false;
  const colors = Colors.light;

  const setTheme = (_t: Theme) => {
    setThemeChoice('light');
  };

  const toggleTheme = () => {
    setThemeChoice('light');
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
