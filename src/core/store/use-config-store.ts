import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

interface AppFeatures {
  isApiEnabled: boolean;
  isDevModeEnabled: boolean;
  isTrackingEnabled: boolean;
  isReferralEnabled: boolean;
  isMultiHubEnabled: boolean;
  commissionRate: number;
  referralBonus: number;
  isServiceOpen: boolean;
  isMobileMoneyEnabled: boolean;
  isCashEnabled: boolean;
  services: any[];
  promos: any[];
}

const parseConfigValue = (value: any) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;

  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch (error) {
      return value;
    }
  }

  return value;
};

interface ConfigState {
  features: AppFeatures;
  isLoading: boolean;
  fetchRemoteConfig: () => Promise<void>;
  updateRemoteConfig: (updates: Partial<AppFeatures>) => Promise<void>;
  toggleFeature: (feature: keyof AppFeatures) => void;
  setFeature: (feature: keyof AppFeatures, value: any) => void;
}

const toDbKey = (key: keyof AppFeatures | string) => {
  if (key === 'services') return 'app_services';
  if (key === 'promos') return 'app_promos';
  return key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      features: {
        isApiEnabled: true,
        isDevModeEnabled: true,
        isTrackingEnabled: true,
        isReferralEnabled: true,
        isMultiHubEnabled: true,
        commissionRate: 30,
        referralBonus: 500,
        isServiceOpen: true,
        isMobileMoneyEnabled: true,
        isCashEnabled: true,
        services: [],
        promos: [],
      },
      isLoading: false,

      fetchRemoteConfig: async () => {
        set({ isLoading: true });
        try {
          const { data, error } = await supabase.from('system_config').select('*');
          if (!error && data) {
            const updates: Partial<AppFeatures> = {};
            data.forEach(item => {
              const parsedValue = parseConfigValue(item.value);
              if (item.key === 'commission_rate') updates.commissionRate = Number(parsedValue);
              if (item.key === 'referral_bonus') updates.referralBonus = Number(parsedValue);
              if (item.key === 'is_service_open') updates.isServiceOpen = Boolean(parsedValue);
              if (item.key === 'is_api_enabled') updates.isApiEnabled = Boolean(parsedValue);
              if (item.key === 'is_mobile_money_enabled') updates.isMobileMoneyEnabled = Boolean(parsedValue);
              if (item.key === 'is_cash_enabled') updates.isCashEnabled = Boolean(parsedValue);
              if (item.key === 'app_services') updates.services = Array.isArray(parsedValue) ? parsedValue : [];
              if (item.key === 'app_promos') updates.promos = Array.isArray(parsedValue) ? parsedValue : [];
            });
            set((state) => ({ features: { ...state.features, ...updates } }));
          }
        } catch (e) {
          console.error('[ConfigStore] Fetch error:', e);
        } finally {
          set({ isLoading: false });
        }
      },

      updateRemoteConfig: async (updates) => {
        set({ isLoading: true });
        try {
          const promises = Object.entries(updates).map(([key, value]) => {
            const dbKey = toDbKey(key);
            return supabase.from('system_config').upsert({ key: dbKey, value });
          });
          
          await Promise.all(promises);
          set((state) => ({ features: { ...state.features, ...updates } }));
        } catch (e) {
          console.error('[ConfigStore] Update error:', e);
        } finally {
          set({ isLoading: false });
        }
      },

      toggleFeature: (feature) => {
        const newVal = !get().features[feature];
        get().setFeature(feature, newVal);
      },

      setFeature: (feature, value) => {
        set((state) => ({ 
          features: { ...state.features, [feature]: value } 
        }));
      },
    }),
    {
      name: 'express-config',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
