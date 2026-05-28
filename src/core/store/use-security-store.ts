import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as LocalAuthentication from 'expo-local-authentication';
import secureStorage from '../storage/secureStore';

interface SecurityState {
  isBiometricEnabled: boolean;
  isBiometricAvailable: boolean;
  isCheckingAvailability: boolean;
  refreshBiometricAvailability: () => Promise<boolean>;
  setBiometricEnabled: (enabled: boolean) => Promise<{ ok: boolean; message?: string }>;
  authenticate: (reason?: string) => Promise<boolean>;
}

export const useSecurityStore = create<SecurityState>()(
  persist(
    (set, get) => ({
      isBiometricEnabled: false,
      isBiometricAvailable: false,
      isCheckingAvailability: false,

      refreshBiometricAvailability: async () => {
        set({ isCheckingAvailability: true });

        try {
          const hasHardware = await LocalAuthentication.hasHardwareAsync();
          const isEnrolled = await LocalAuthentication.isEnrolledAsync();
          const isAvailable = hasHardware && isEnrolled;

          set({
            isBiometricAvailable: isAvailable,
            isCheckingAvailability: false,
          });

          if (!isAvailable && get().isBiometricEnabled) {
            set({ isBiometricEnabled: false });
          }

          return isAvailable;
        } catch (error) {
          set({
            isBiometricAvailable: false,
            isBiometricEnabled: false,
            isCheckingAvailability: false,
          });
          return false;
        }
      },

      setBiometricEnabled: async (enabled) => {
        const isAvailable = await get().refreshBiometricAvailability();

        if (enabled && !isAvailable) {
          return {
            ok: false,
            message: 'Biométrie indisponible sur appareil.',
          };
        }

        if (enabled) {
          const success = await get().authenticate('Confirmez activation biométrie.');
          if (!success) {
            return {
              ok: false,
              message: 'Authentification biométrique refusée.',
            };
          }
        }

        set({ isBiometricEnabled: enabled });
        return { ok: true };
      },

      authenticate: async (reason = 'Authentifiez-vous.') => {
        const isAvailable = await get().refreshBiometricAvailability();
        if (!isAvailable) {
          return false;
        }

        try {
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: reason,
            disableDeviceFallback: false,
            cancelLabel: 'Annuler',
            fallbackLabel: 'Code appareil',
          });

          return result.success;
        } catch (error) {
          return false;
        }
      },
    }),
    {
      name: 'express-security',
      storage: createJSONStorage(() => secureStorage as any),
      partialize: (state) => ({
        isBiometricEnabled: state.isBiometricEnabled,
      }),
    }
  )
);
