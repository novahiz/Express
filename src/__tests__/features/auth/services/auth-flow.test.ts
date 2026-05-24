import {
  AUTH_OTP_LENGTH,
  beginPasswordRecovery,
  normalizeEmail,
  requestPasswordRecoveryCode,
  resolveVerifyOtpType,
  resendOtpCode,
  verifyOtpCode,
} from '../../../../features/auth/services/auth-flow';

describe('auth-flow', () => {
  const createClient = () => ({
    auth: {
      resetPasswordForEmail: jest.fn().mockResolvedValue({ data: {}, error: null }),
      resend: jest.fn().mockResolvedValue({ data: {}, error: null }),
      verifyOtp: jest.fn().mockResolvedValue({ data: { session: { access_token: 'token' } }, error: null }),
    },
  });

  it('normalizes emails before auth requests', () => {
    expect(normalizeEmail('  Client@Example.COM ')).toBe('client@example.com');
  });

  it('uses the configured Supabase PIN length', () => {
    expect(AUTH_OTP_LENGTH).toBe(6);
  });

  it('starts password recovery with Supabase recovery emails instead of passwordless login', async () => {
    const client = createClient();

    const result = await requestPasswordRecoveryCode(client, '  Client@Example.COM ');

    expect(result).toEqual({ ok: true, email: 'client@example.com' });
    expect(client.auth.resetPasswordForEmail).toHaveBeenCalledWith('client@example.com', {
      redirectTo: 'express://reset-password',
    });
  });

  it('verifies signup PINs as email OTPs and recovery PINs as recovery OTPs', async () => {
    const client = createClient();

    await verifyOtpCode(client, { email: 'user@example.com', token: '123456', flow: 'signup' });
    await verifyOtpCode(client, { email: 'user@example.com', token: '567890', flow: 'recovery' });

    expect(resolveVerifyOtpType('signup')).toBe('email');
    expect(resolveVerifyOtpType('recovery')).toBe('recovery');
    expect(client.auth.verifyOtp).toHaveBeenNthCalledWith(1, {
      email: 'user@example.com',
      token: '123456',
      type: 'email',
    });
    expect(client.auth.verifyOtp).toHaveBeenNthCalledWith(2, {
      email: 'user@example.com',
      token: '567890',
      type: 'recovery',
    });
  });

  it('resends signup with confirmation resend and recovery with resetPasswordForEmail', async () => {
    const client = createClient();

    await resendOtpCode(client, { email: 'user@example.com', flow: 'signup' });
    await resendOtpCode(client, { email: 'user@example.com', flow: 'recovery' });

    expect(client.auth.resend).toHaveBeenCalledWith({ type: 'signup', email: 'user@example.com' });
    expect(client.auth.resetPasswordForEmail).toHaveBeenCalledWith('user@example.com', {
      redirectTo: 'express://reset-password',
    });
  });

  it('marks password recovery before verifying the recovery PIN', async () => {
    const client = createClient();
    const markRecovery = jest.fn();

    await beginPasswordRecovery(client, {
      email: 'user@example.com',
      token: '123456',
      markRecovery,
    });

    expect(markRecovery).toHaveBeenCalledTimes(1);
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({
      email: 'user@example.com',
      token: '123456',
      type: 'recovery',
    });
  });

  it('clears password recovery state when recovery PIN verification fails', async () => {
    const client = createClient();
    const markRecovery = jest.fn();
    const clearRecovery = jest.fn();
    client.auth.verifyOtp.mockResolvedValueOnce({
      data: { session: null },
      error: { message: 'invalid otp' },
    });

    await beginPasswordRecovery(client, {
      email: 'user@example.com',
      token: '0000',
      markRecovery,
      clearRecovery,
    });

    expect(markRecovery).toHaveBeenCalledTimes(1);
    expect(clearRecovery).toHaveBeenCalledTimes(1);
  });
});
