import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeChoice = 'light';

interface ThemeState {
  themeChoice: ThemeChoice;
  setThemeChoice: (choice: ThemeChoice) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeChoice: 'light',
      setThemeChoice: () => set({ themeChoice: 'light' }),
    }),
    {
      name: 'express-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
