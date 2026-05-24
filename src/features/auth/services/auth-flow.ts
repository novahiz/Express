export const AUTH_OTP_LENGTH = 6;
export const PASSWORD_RECOVERY_REDIRECT_URL = 'express://reset-password';

export type AuthVerificationFlow = 'signup' | 'recovery';
export type VerifyOtpType = 'email' | 'recovery';

type AuthError = { message: string } | null;

interface AuthFlowClient {
  auth: {
    resetPasswordForEmail: (
      email: string,
      options?: { redirectTo?: string }
    ) => PromiseLike<{ data?: unknown; error: AuthError }>;
    resend: (credentials: { type: 'signup'; email: string }) => PromiseLike<{ data?: unknown; error: AuthError }>;
    verifyOtp: (credentials: {
      email: string;
      token: string;
      type: VerifyOtpType;
    }) => PromiseLike<{ data?: unknown; error: AuthError }>;
  };
}

export type PasswordRecoveryResult =
  | { ok: true; email: string }
  | { ok: false; reason: 'missing_email' | 'send_failed'; error?: AuthError };

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function resolveVerifyOtpType(flow: AuthVerificationFlow): VerifyOtpType {
  return flow === 'recovery' ? 'recovery' : 'email';
}

export async function requestPasswordRecoveryCode(
  client: AuthFlowClient,
  email: string
): Promise<PasswordRecoveryResult> {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return { ok: false, reason: 'missing_email' };
  }

  const { error } = await client.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo: PASSWORD_RECOVERY_REDIRECT_URL,
  });

  if (error) {
    return { ok: false, reason: 'send_failed', error };
  }

  return { ok: true, email: normalizedEmail };
}

export function verifyOtpCode(
  client: AuthFlowClient,
  params: { email: string; token: string; flow: AuthVerificationFlow }
) {
  return client.auth.verifyOtp({
    email: normalizeEmail(params.email),
    token: params.token,
    type: resolveVerifyOtpType(params.flow),
  });
}

export function resendOtpCode(
  client: AuthFlowClient,
  params: { email: string; flow: AuthVerificationFlow }
) {
  const email = normalizeEmail(params.email);

  if (params.flow === 'recovery') {
    return client.auth.resetPasswordForEmail(email, {
      redirectTo: PASSWORD_RECOVERY_REDIRECT_URL,
    });
  }

  return client.auth.resend({ type: 'signup', email });
}

export async function beginPasswordRecovery(
  client: AuthFlowClient,
  params: { email: string; token: string; markRecovery: () => void; clearRecovery?: () => void }
) {
  params.markRecovery();

  try {
    const result = await verifyOtpCode(client, {
      email: params.email,
      token: params.token,
      flow: 'recovery',
    });

    if (result.error) {
      params.clearRecovery?.();
    }

    return result;
  } catch (error) {
    params.clearRecovery?.();
    throw error;
  }
}
