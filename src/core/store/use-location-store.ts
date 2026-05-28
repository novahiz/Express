import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LocationState {
  pickupAddress: string | null;
  destinationAddress: string | null;
  recentSearches: string[];
  setPickup: (address: string) => void;
  setDestination: (address: string) => void;
  pushRecentSearch: (address: string) => void;
  clear: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      pickupAddress: null,
      destinationAddress: null,
      recentSearches: [],
      setPickup: (address) => set({ pickupAddress: address }),
      setDestination: (address) => set({ destinationAddress: address }),
      pushRecentSearch: (address) =>
        set((state) => ({
          recentSearches: [address, ...state.recentSearches.filter((item) => item !== address)].slice(0, 8),
        })),
      clear: () => set({ pickupAddress: null, destinationAddress: null }),
    }),
    {
      name: 'express-location',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        pickupAddress: state.pickupAddress,
        destinationAddress: state.destinationAddress,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
