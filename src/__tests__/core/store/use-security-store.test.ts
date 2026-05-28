import { useSecurityStore } from '../../../core/store/use-security-store';

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn().mockResolvedValue(true),
  isEnrolledAsync: jest.fn().mockResolvedValue(true),
  authenticateAsync: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('../../../core/lib/supabase', () => ({}));

describe('useSecurityStore', () => {
  beforeEach(() => {
    useSecurityStore.setState({
      isBiometricEnabled: false,
      isBiometricAvailable: false,
      isCheckingAvailability: false,
    });
  });

  it('should have initial state', () => {
    const state = useSecurityStore.getState();
    expect(state.isBiometricEnabled).toBe(false);
    expect(state.isBiometricAvailable).toBe(false);
  });

  it('should refresh biometric availability', async () => {
    const result = await useSecurityStore.getState().refreshBiometricAvailability();

    const state = useSecurityStore.getState();
    expect(result).toBe(true);
    expect(state.isBiometricAvailable).toBe(true);
    expect(state.isCheckingAvailability).toBe(false);
  });

  it('should disable biometric when hardware not available', async () => {
    const mockModule = require('expo-local-authentication');
    mockModule.hasHardwareAsync.mockResolvedValueOnce(false);
    mockModule.isEnrolledAsync.mockResolvedValueOnce(false);

    useSecurityStore.setState({ isBiometricEnabled: true });

    await useSecurityStore.getState().refreshBiometricAvailability();

    const state = useSecurityStore.getState();
    expect(state.isBiometricEnabled).toBe(false);
    expect(state.isBiometricAvailable).toBe(false);
  });

  it('should authenticate successfully', async () => {
    const result = await useSecurityStore.getState().authenticate('Test reason');

    expect(result).toBe(true);
  });

  it('should fail authentication when biometric unavailable', async () => {
    const mockModule = require('expo-local-authentication');
    mockModule.hasHardwareAsync.mockResolvedValueOnce(false);

    const result = await useSecurityStore.getState().authenticate('Test reason');

    expect(result).toBe(false);
  });

  it('should set biometric enabled', async () => {
    const result = await useSecurityStore.getState().setBiometricEnabled(true);

    const state = useSecurityStore.getState();
    expect(result.ok).toBe(true);
    expect(state.isBiometricEnabled).toBe(true);
  });

  it('should fail to enable biometric when unavailable', async () => {
    const mockModule = require('expo-local-authentication');
    mockModule.hasHardwareAsync.mockResolvedValueOnce(false);
    mockModule.isEnrolledAsync.mockResolvedValueOnce(false);

    const result = await useSecurityStore.getState().setBiometricEnabled(true);

    expect(result.ok).toBe(false);
    expect(result.message).toContain('indisponible');
  });
});
