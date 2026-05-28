import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import secureStorage from '../storage/secureStore';
import { supabase } from '../lib/supabase';

import { Profile, UserRole } from '../types/database';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  displayId: string;
  avatarUrl?: string;
  balance?: number;
  age?: number;
  city?: string;
  country?: string;
  gender?: 'M' | 'F' | 'O' | 'P';
  ifu?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  initializeAuth: () => () => void;
  syncUserWithSupabase: () => Promise<void>;
  isPasswordRecoverySession: boolean;
  beginPasswordRecoverySession: () => void;
  cancelPasswordRecoverySession: () => void;
  completePasswordRecoverySession: () => Promise<void>;
  hasSeenOnboarding: boolean;
  lastLoginTimestamp: number | null;
  hasLoggedInOnce: boolean;
  setHasSeenOnboarding: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      hasSeenOnboarding: false,
      lastLoginTimestamp: null,
      hasLoggedInOnce: false,
      isPasswordRecoverySession: false,
      
      setHasSeenOnboarding: (value) => set({ hasSeenOnboarding: value }),
      beginPasswordRecoverySession: () => {
        set({ isPasswordRecoverySession: true, isAuthenticated: false, user: null, isLoading: false });
      },
      cancelPasswordRecoverySession: () => {
        set({ isPasswordRecoverySession: false });
      },
      completePasswordRecoverySession: async () => {
        await supabase.auth.signOut();
        set({
          isPasswordRecoverySession: false,
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
      login: async (user) => {
        set({ 
          user, 
          isAuthenticated: true, 
          isLoading: false,
          lastLoginTimestamp: Date.now(),
          hasLoggedInOnce: true,
          isPasswordRecoverySession: false,
        });
      },

      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, isAuthenticated: false, isLoading: false, isPasswordRecoverySession: false });
      },

      initializeAuth: () => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (session) {
            if (get().isPasswordRecoverySession) {
              set({ user: null, isAuthenticated: false, isLoading: false });
              return;
            }
            await get().syncUserWithSupabase();
          } else {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        });
        return () => subscription.unsubscribe();
      },

      checkSession: async () => {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (error) {
            set({ isLoading: false, isAuthenticated: false, user: null });
            return;
          }
          if (session) {
            if (get().isPasswordRecoverySession) {
              set({ isLoading: false, isAuthenticated: false, user: null });
              return;
            }
            await get().syncUserWithSupabase();
          } else {
            set({ isLoading: false, isAuthenticated: false, user: null });
          }
        } catch (e) {
          console.error('checkSession error:', e);
          set({ isLoading: false, isAuthenticated: false, user: null });
        }
      },

      syncUserWithSupabase: async () => {
        try {
          const { data: profile, error } = await supabase.rpc('get_current_profile');

          if (error || !profile) {
            // Fallback to basic auth info if RPC fails or profile missing
            const { data: { user: sbUser } } = await supabase.auth.getUser();
            if (sbUser) {
              const metadata = (sbUser.user_metadata || {}) as any;
              const resolvedRole = (metadata.role || metadata.user_type || 'client') as UserRole;
              set({
                user: {
                  id: sbUser.id,
                  name: metadata.name || metadata.full_name || 'Utilisateur',
                  email: sbUser.email!,
                  role: resolvedRole,
                  displayId: 'REF-FETCHING',
                  balance: 0,
                },
                isAuthenticated: true,
                isLoading: false
              });
            } else {
              set({ isLoading: false, isAuthenticated: false });
            }
            return;
          }

          set({
            user: {
              id: profile.id,
              name: profile.full_name || 'Utilisateur',
              email: profile.email,
              role: (profile.role as UserRole) || (profile.user_type as UserRole) || 'client',
              displayId: profile.display_id || 'ID-0000',
              avatarUrl: profile.avatar_url,
              balance: profile.balance ?? 0,
              city: profile.city,
              country: profile.country,
              gender: profile.gender,
              ifu: profile.ifu,
            },
            isAuthenticated: true,
            isLoading: false
          });
        } catch (e) {
          console.error('syncUserWithSupabase error:', e);
          set({ isLoading: false, isAuthenticated: false, user: null });
        }
      },
    }),
    {
      name: 'express-auth',
      storage: createJSONStorage(() => secureStorage as any),
      onRehydrateStorage: () => (state) => {
        if (state) state.checkSession();
      },
    }
  )
);
