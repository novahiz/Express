import { useAuthStore, User } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';

jest.mock('../../../core/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
    },
    rpc: jest.fn().mockResolvedValue({ data: null, error: null }),
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('useAuthStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasSeenOnboarding: false,
      lastLoginTimestamp: null,
      hasLoggedInOnce: false,
      isPasswordRecoverySession: false,
    });
  });

  it('should have initial state', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(false);
  });

  it('should login user correctly', async () => {
    const mockUser: User = {
      id: 'test-uuid',
      name: 'Test User',
      email: 'test@example.com',
      role: 'client',
      displayId: 'REF-TEST123',
    };

    await useAuthStore.getState().login(mockUser);

    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
    expect(state.hasLoggedInOnce).toBe(true);
    expect(state.lastLoginTimestamp).toBeDefined();
  });

  it('should logout user correctly', async () => {
    const mockUser: User = {
      id: 'test-uuid',
      name: 'Test User',
      email: 'test@example.com',
      role: 'client',
      displayId: 'REF-TEST123',
    };

    useAuthStore.setState({ user: mockUser, isAuthenticated: true });

    await useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should set onboarding status', () => {
    useAuthStore.getState().setHasSeenOnboarding(true);
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(true);

    useAuthStore.getState().setHasSeenOnboarding(false);
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(false);
  });

  it('should keep recovery sessions inside the reset password flow', async () => {
    (supabase.auth.getSession as jest.Mock).mockResolvedValueOnce({
      data: { session: { user: { id: 'test-uuid' } } },
      error: null,
    });

    useAuthStore.getState().beginPasswordRecoverySession();
    await useAuthStore.getState().checkSession();

    const state = useAuthStore.getState();
    expect(state.isPasswordRecoverySession).toBe(true);
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  it('should cancel password recovery state without signing out', () => {
    useAuthStore.getState().beginPasswordRecoverySession();
    useAuthStore.getState().cancelPasswordRecoverySession();

    expect(useAuthStore.getState().isPasswordRecoverySession).toBe(false);
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
  });
});
