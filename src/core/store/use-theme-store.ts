import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeChoice = 'light' | 'dark';

interface ThemeState {
  themeChoice: ThemeChoice | null; // null = follow system
  setThemeChoice: (choice: ThemeChoice | null) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeChoice: null, // follow system by default
      setThemeChoice: (choice) => set({ themeChoice: choice }),
    }),
    {
      name: 'express-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
