import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const storageImpl =
  Platform.OS === 'web'
    ? {
        getItemAsync: AsyncStorage.getItem,
        setItemAsync: AsyncStorage.setItem,
        deleteItemAsync: AsyncStorage.removeItem,
      }
    : SecureStore;

const secureStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      const value = await storageImpl.getItemAsync(key);
      return value;
    } catch (error) {
      console.warn(`SecureStore getItem error for key ${key}:`, error);
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await storageImpl.setItemAsync(key, value);
    } catch (error) {
      console.warn(`SecureStore setItem error for key ${key}:`, error);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await storageImpl.deleteItemAsync(key);
    } catch (error) {
      console.warn(`SecureStore removeItem error for key ${key}:`, error);
    }
  },
};

export default secureStorage;
